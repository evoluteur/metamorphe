// - chat w/ the UI: page context, UI tools (ui_show, ui_form)
import { describe, it, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import "../../../core/test/fixtures/models/index.ts";
import { db } from "@metamorphe/core/db";
import { chat, setChatClient, systemPrompt } from "../../scripts/chat.ts";
import { describeContext, runUiTool } from "../../scripts/chat-ui.ts";

// - fake database: the record exists
let rows: unknown[] = [{ id: 3, title: "a" }];
db.conn = {
  many: async () => rows,
  one: async () => rows[0],
  oneOrNone: async () => rows[0] ?? null,
} as unknown as typeof db.conn;

const editor = { user: { id: 2 }, role: "editor" as const };
const viewer = { user: { id: 2 }, role: "viewer" as const };
const admin = { user: { id: 1 }, role: "admin" as const };
const reqOf = (body: unknown) =>
  ({ params: {}, query: {}, body, user: { id: 2, email: "v@b.c" }, role: "editor" }) as unknown as Request;

let replies: { content: unknown[]; stop_reason: string }[] = [];
const calls: {
  system: string;
  tools: { name: string }[];
  messages: { role: string; content: unknown }[];
}[] = [];
beforeEach(() => {
  rows = [{ id: 3, title: "a" }];
  replies = [];
  calls.length = 0;
  setChatClient({
    messages: {
      create: async (p: { system: string; tools: { name: string }[] }) => {
        calls.push(p);
        return replies.shift() as never;
      },
    },
  } as never);
});
after(() => setChatClient(null));

describe("chat context", () => {
  it("describes the page of the user", () => {
    const d = describeContext({ path: "/apps/todo/list?complete=0&search=milk&x=1" });
    assert.match(d!, /list view of todo/);
    assert.match(d!, /search "milk"/);
    assert.doesNotMatch(d!, /x=1 \(|, x=1/);
    assert.match(describeContext({ path: "/apps/todo/browse/3" })!, /record id 3/);
    assert.equal(describeContext({ path: "/designer" }), null);
    assert.match(
      describeContext({ path: "/dashboards/graph/organizer/todo/category?complete=0" })!,
      /Graph page \(Dashboards\) of todo .*by category.*complete=0/,
    );
    assert.equal(describeContext({ path: "/apps/nope/list" }), null);
    assert.equal(describeContext(null), null);
  });

  it("goes in the prompt, and the UI tools are given to Claude", async () => {
    assert.match(systemPrompt(reqOf({}), { path: "/apps/todo/list" }), /NOW the user is looking at the list view of todo/);
    replies = [{ stop_reason: "end_turn", content: [{ type: "text", text: "ok" }] }];
    let answered: { messages: { content: unknown }[] } | undefined;
    const res = {
      json: (b: typeof answered) => ((answered = b), res),
      status: () => res,
    } as unknown as Response;
    await chat(reqOf({ messages: [{ role: "user", content: "hi" }], context: { path: "/apps/todo/browse/3" } }), res);
    // - the UI gets the conversation w/o the note
    assert.equal(answered!.messages[0].content, "hi");
    assert.match(calls[0].system, /record id 3/);
    // - the page is noted at the end of the last message (only for Claude)
    const last = calls[0].messages.at(-1);
    assert.match(String(last.content), /hi\n\n\[Note from the app: NOW the user is looking at the browse view of todo.*record id 3/);
    assert.ok(calls[0].tools.some((t) => t.name === "ui_show"));
    assert.ok(calls[0].tools.some((t) => t.name === "ui_form"));
  });
});

describe("ui_show", () => {
  it("takes filters on the rows of a collection", async () => {
    const r = await runUiTool(viewer, "ui_show", {
      object: "artist",
      filters: { "music_album.title": "blue" },
    });
    assert.equal(r.path, "/apps/artist/list?music_album.title=eq.blue");
    await assert.rejects(
      runUiTool(viewer, "ui_show", { object: "artist", filters: { "music_album.nope": "a" } }),
      /Unknown field/,
    );
  });

  it("writes the filters as the UI does (checkboxes of lists of values)", async () => {
    const r = await runUiTool(viewer, "ui_show", {
      object: "todo",
      filters: { category: "2", priority: "eq.1", complete: "false" },
    });
    assert.equal(r.path, "/apps/todo/list?category=in.2&priority=in.1&complete=0");
    const r2 = await runUiTool(viewer, "ui_show", {
      object: "todo",
      filters: { category: "in.1,2", title: "milk", priority: "null" },
    });
    assert.equal(r2.path, "/apps/todo/list?category=in.1%2C2&title=eq.milk&priority=null");
  });


  it("opens the Graph page (Dashboards) of a field, w/ filters", async () => {
    const r = await runUiTool(viewer, "ui_show", {
      object: "todo",
      view: "graph",
      field: "category",
      filters: { complete: "0" },
      search: "milk",
    });
    assert.equal(r.path, "/dashboards/graph/organizer/todo/category?complete=0&search=milk");
    const bars = await runUiTool(viewer, "ui_show", {
      object: "todo",
      view: "graph",
      field: "category",
      chartType: "bars",
    });
    assert.equal(bars.path, "/dashboards/graph/organizer/todo/category?_type=bars");
    await assert.rejects(
      runUiTool(viewer, "ui_show", { object: "todo", view: "graph", field: "category", chartType: "donut" }),
      /Unknown chart type/,
    );
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", view: "graph" }), /not a field to chart/);
    // - split by a second field (a lov or a boolean)
    const by = await runUiTool(viewer, "ui_show", {
      object: "todo",
      view: "graph",
      field: "category",
      by: "complete",
    });
    assert.equal(by.path, "/dashboards/graph/organizer/todo/category?_by=complete");
    await assert.rejects(
      runUiTool(viewer, "ui_show", { object: "todo", view: "graph", field: "category", by: "title" }),
      /can't split a graph/,
    );
  });

  it("opens the mass update of a list (admins), w/ its filters", async () => {
    const r = await runUiTool(admin, "ui_show", {
      object: "todo",
      view: "massupdate",
      filters: { complete: "0" },
      search: "milk",
    });
    assert.equal(r.path, "/apps/todo/massupdate?complete=0&search=milk");
  });

  it("gives the path of a list w/ filters, search and sort", async () => {
    const r = await runUiTool(viewer, "ui_show", {
      object: "todo",
      filters: { priority: "eq.1" },
      search: "milk",
      order: "title.desc",
    });
    assert.equal(r.ui, "show");
    assert.equal(r.path, "/apps/todo/list?priority=in.1&search=milk&order=title.desc");
  });

  it("gives the path of a record (which must exist)", async () => {
    const r = await runUiTool(viewer, "ui_show", { object: "todo", view: "browse", id: 3 });
    assert.equal(r.path, "/apps/todo/browse/3");
    rows = [];
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", view: "browse", id: 9 }), /not found/);
  });

  it("refuses unknown objects, fields, and edit for viewers", async () => {
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "nope" }), /Unknown object/);
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", filters: { nope: "eq.1" } }), /Unknown field/);
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", view: "browse" }), /needs the id/);
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", view: "edit", id: 3 }), /editor role/);
    await assert.rejects(runUiTool(viewer, "ui_show", { object: "todo", view: "massupdate" }), /admin role/);
  });
});

describe("ui_form", () => {
  it("opens a new record w/ values (nothing saved)", async () => {
    const r = await runUiTool(editor, "ui_form", { object: "todo", values: { title: "Buy milk" } });
    assert.deepEqual(
      { ui: r.ui, object: r.object, id: r.id, values: r.values },
      { ui: "form", object: "todo", id: null, values: { title: "Buy milk" } },
    );
  });

  it("opens a record to change", async () => {
    const r = await runUiTool(editor, "ui_form", { object: "todo", id: 3, values: { title: "b" } });
    assert.equal(r.id, "3");
  });

  it("needs the editor role and known fields", async () => {
    await assert.rejects(runUiTool(viewer, "ui_form", { object: "todo", values: { title: "x" } }), /editor role/);
    await assert.rejects(runUiTool(editor, "ui_form", { object: "todo", values: { nope: 1 } }), /Unknown field/);
  });
});
