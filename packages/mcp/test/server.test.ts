// - the tools on core, w/ a fake database (db.conn): no Postgres needed
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import "../../core/test/fixtures/models/index.ts";
import { db } from "@metamorphe/core/db";
import { runTool, tools, toolsForClaude, type Ctx } from "@metamorphe/core/tools";

let answers: unknown[] = [];
const sqls: string[] = [];
const next = (sql: string) => {
  sqls.push(sql);
  return Promise.resolve(answers.shift());
};
db.conn = {
  one: (sql: string) =>
    next(sql).then((d) => {
      if (d == null) throw new Error("No data returned from the query.");
      return d;
    }),
  many: (sql: string) =>
    next(sql).then((d) => {
      if (!d || !(d as unknown[]).length)
        throw new Error("No data returned from the query.");
      return d;
    }),
  oneOrNone: (sql: string) => next(sql).then((d) => d ?? null),
  manyOrNone: (sql: string) => next(sql).then((d) => d ?? []),
  none: (sql: string) => next(sql).then(() => null),
} as unknown as typeof db.conn;

const admin: Ctx = { user: { id: 1 }, role: "admin" };
const viewer: Ctx = { user: { id: 2 }, role: "viewer" };
const editor: Ctx = { user: { id: 3 }, role: "editor" };

beforeEach(() => {
  answers = [];
  sqls.length = 0;
});

describe("mcp tools", () => {
  it("have a JSON Schema for the Claude API", () => {
    const list = toolsForClaude();
    assert.equal(list.length, tools.length);
    const create = list.find((t) => t.name === "record_create")!;
    const schema = create.input_schema as { type: string; required: string[] };
    assert.equal(schema.type, "object");
    assert.deepEqual(schema.required, ["object", "values"]);
    assert.ok(!("$schema" in create.input_schema));
  });

  it("have unique names and descriptions", () => {
    const names = tools.map((t) => t.name);
    assert.equal(new Set(names).size, names.length);
    tools.forEach((t) => assert.ok(t.description.length > 10, t.name));
  });

  it("list the objects (not the Designer ones)", async () => {
    const list = (await runTool(viewer, "models_list", {})) as { id: string }[];
    const ids = list.map((m) => m.id);
    assert.ok(ids.includes("todo"));
    assert.ok(!ids.includes("object"));
  });

  it("describe an object w/ its fields and values", async () => {
    const m = (await runTool(viewer, "model_describe", { object: "todo" })) as {
      fields: { id: string; values?: unknown[] }[];
    };
    const cat = m.fields.find((f) => f.id === "category")!;
    assert.ok(cat.values?.length);
    await assert.rejects(
      runTool(viewer, "model_describe", { object: "nope" }),
      /Unknown object/,
    );
  });

  it("list records w/ filters, search, tag and the total", async () => {
    answers = [[{ id: 1, title: "a", _full_count: 12 }]];
    const r = (await runTool(viewer, "records_list", {
      object: "todo",
      filters: { complete: "0" },
      search: "milk",
      tag: "home",
      pageSize: 5,
    })) as { total: number; records: Record<string, unknown>[] };
    assert.equal(r.total, 12);
    assert.deepEqual(r.records, [{ id: 1, title: "a" }]);
    assert.match(sqls[0], /evol_tag/);
    assert.match(sqls[0], /LIMIT 5/);
  });

  it("propose a write w/o confirm (nothing written)", async () => {
    const p = (await runTool(editor, "record_create", {
      object: "todo",
      values: { title: "Buy milk", priority: 1 },
    })) as { proposed: boolean };
    assert.equal(p.proposed, true);
    assert.equal(sqls.length, 0);

    answers = [{ id: 9, title: "Buy milk" }];
    const done = await runTool(editor, "record_create", {
      object: "todo",
      values: { title: "Buy milk", priority: 1 },
      confirm: true,
    });
    assert.deepEqual(done, { id: 9, title: "Buy milk" });
    assert.match(sqls[0], /^INSERT INTO /);
  });

  it("check the values and the role", async () => {
    await assert.rejects(
      runTool(editor, "record_create", {
        object: "todo",
        values: { title: "" },
      }),
      (err: { invalids?: unknown[] }) => !!err.invalids?.length,
    );
    await assert.rejects(
      runTool(viewer, "record_create", {
        object: "todo",
        values: { title: "x" },
      }),
      /editor role needed/,
    );
    await assert.rejects(
      runTool(editor, "model_save", { model: { id: "x" } }),
      /designer role needed/,
    );
  });

  it("propose an update w/ the current and new values", async () => {
    answers = [{ id: 4, title: "Old" }];
    const p = (await runTool(admin, "record_update", {
      object: "todo",
      id: 4,
      values: { title: "New" },
    })) as { changes: Record<string, { from: unknown; to: unknown }> };
    assert.deepEqual(p.changes.title, { from: "Old", to: "New" });
    assert.equal(sqls.length, 1);
    assert.match(sqls[0], /^SELECT /);
  });

  it("propose a delete w/ the titles", async () => {
    answers = [{ id: 4, title: "Old" }, null];
    const p = (await runTool(admin, "record_delete", {
      object: "todo",
      ids: [4, 5],
    })) as {
      records: unknown[];
    };
    assert.deepEqual(p.records, [
      { id: "4", title: "Old" },
      { id: "5", notFound: true },
    ]);
  });
});

describe("mcp server", () => {
  it("lists its tools and answers a call (MCP client in memory)", async () => {
    const { Client } =
      await import("@modelcontextprotocol/sdk/client/index.js");
    const { InMemoryTransport } =
      await import("@modelcontextprotocol/sdk/inMemory.js");
    const { buildServer } = await import("../src/server.ts");
    const server = buildServer(viewer);
    const [a, b] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "test", version: "1.0.0" });
    await Promise.all([server.connect(a), client.connect(b)]);

    const { tools: listed } = await client.listTools();
    assert.equal(listed.length, tools.length);
    const create = listed.find((t) => t.name === "record_create")!;
    assert.equal(create.annotations?.readOnlyHint, false);

    const r = await client.callTool({ name: "models_list", arguments: {} });
    const text = (r.content as { text: string }[])[0].text;
    assert.ok(JSON.parse(text).some((m: { id: string }) => m.id === "todo"));

    const e = await client.callTool({
      name: "record_create",
      arguments: { object: "todo", values: { title: "x" } },
    });
    assert.equal(e.isError, true);
    assert.match(
      (e.content as { text: string }[])[0].text,
      /editor role needed/,
    );
    await client.close();
  });
});
