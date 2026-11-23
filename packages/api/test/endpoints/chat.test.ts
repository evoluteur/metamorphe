// - chat w/ Claude: a fake client of the Claude API, a fake database
import { describe, it, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import "../../../core/test/fixtures/models/index.ts";
import { db } from "@metamorphe/core/db";
import { requiredRole } from "../../scripts/utils/auth.ts";
import config from "../../config.ts";
import { chat, checkMessages, setChatClient } from "../../scripts/chat.ts";

// - fake Claude: answers w/ the next contents (tool_use, then text)
let replies: { content: unknown[]; stop_reason: string }[] = [];
const calls: { messages: unknown[]; tools: { name: string }[] }[] = [];
const fakeClaude = {
  messages: {
    create: async (params: { messages: unknown[]; tools: { name: string }[] }) => {
      calls.push({ messages: [...params.messages], tools: params.tools });
      return replies.shift() as never;
    },
  },
};

// - fake database
let rows: unknown[] = [];
db.conn = {
  many: async () => rows,
  one: async () => rows[0],
} as unknown as typeof db.conn;

const reqOf = (body: unknown, role = "viewer") =>
  ({ params: {}, query: {}, body, user: { id: 2, email: "v@b.c", role }, role }) as unknown as Request;
const resOf = () => {
  const out: { status: number; body?: unknown } = { status: 200 };
  const res = {
    status(n: number) {
      out.status = n;
      return res;
    },
    json(b: unknown) {
      out.body = b;
      return res;
    },
  };
  return { res: res as unknown as Response, out };
};

beforeEach(() => {
  replies = [];
  calls.length = 0;
  setChatClient(fakeClaude);
});
after(() => setChatClient(null));

const ask = [{ role: "user", content: "How many to-dos?" }];

describe("chat", () => {
  it("any logged-in user can chat", () => {
    assert.equal(requiredRole("POST", config.apiPath + "chat"), "viewer");
  });

  it("checks the conversation", () => {
    assert.ok(checkMessages([]));
    assert.ok(checkMessages([{ role: "system", content: "x" }]));
    assert.ok(checkMessages([{ role: "assistant", content: "x" }]));
    assert.equal(checkMessages(ask), null);
  });

  it("is not set up w/o API key", async () => {
    setChatClient(null);
    const saved = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    const { res, out } = resOf();
    await chat(reqOf({ messages: ask }), res);
    assert.equal(out.status, 503);
    if (saved) process.env.ANTHROPIC_API_KEY = saved;
  });

  it("runs the tools Claude asks for, then answers", async () => {
    rows = [{ id: 1, title: "a", _full_count: 3 }];
    replies = [
      {
        stop_reason: "tool_use",
        content: [
          { type: "tool_use", id: "t1", name: "records_list", input: { object: "todo" } },
        ],
      },
      { stop_reason: "end_turn", content: [{ type: "text", text: "You have 3 to-dos." }] },
    ];
    const { res, out } = resOf();
    await chat(reqOf({ messages: ask }), res);
    const msgs = (out.body as { messages: { role: string; content: unknown }[] }).messages;
    assert.equal(msgs.length, 4);
    const result = (msgs[2].content as { type: string; content: string }[])[0];
    assert.equal(result.type, "tool_result");
    assert.equal(JSON.parse(result.content).total, 3);
    assert.deepEqual(msgs[3].content, [{ type: "text", text: "You have 3 to-dos." }]);
    assert.ok(calls[0].tools.some((t) => t.name === "record_create"));
  });

  it("tools keep the role of the user (errors go back to Claude)", async () => {
    replies = [
      {
        stop_reason: "tool_use",
        content: [
          {
            type: "tool_use",
            id: "t1",
            name: "record_create",
            input: { object: "todo", values: { title: "x" }, confirm: true },
          },
        ],
      },
      { stop_reason: "end_turn", content: [{ type: "text", text: "Not allowed." }] },
    ];
    const { res, out } = resOf();
    await chat(reqOf({ messages: ask }, "viewer"), res);
    const msgs = (out.body as { messages: { content: unknown }[] }).messages;
    const result = (msgs[2].content as { is_error: boolean; content: string }[])[0];
    assert.equal(result.is_error, true);
    assert.match(result.content, /editor role needed/);
  });

  it("answers the errors of the Claude API", async () => {
    setChatClient({
      messages: {
        create: async () => {
          throw Object.assign(new Error("overloaded"), { status: 529 });
        },
      },
    });
    const { res, out } = resOf();
    await chat(reqOf({ messages: ask }), res);
    assert.equal(out.status, 502);
    assert.match((out.body as { error: string }).error, /overloaded/);
  });
});
