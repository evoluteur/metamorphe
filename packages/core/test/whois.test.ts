import { describe, it } from "node:test";
import assert from "node:assert/strict";
// - what namedValues reads from a request
type Request = { body?: Record<string, unknown>; user?: { id: number } | null };
import type { Model } from "../src/types.ts";
import "./fixtures/models/index.ts";
import { getModel } from "../src/model-manager.ts";
import sqls from "../src/sql-select.ts";
import crudModule from "../src/records.ts";
import config from "../src/config.ts";

// - namedValues w/ the body and the user of a request
const nv = (m: Model, r: Request, action: string) =>
  sqls.namedValues(m, r.body, action, r.user?.id ?? null);

const m = getModel("todo")!;
const req = (body: Record<string, unknown>, user?: { id: number }) =>
  ({ body, user }) as unknown as Request;

describe("who-is columns (wWhoIs)", () => {
  it("sets created_by and updated_by to the user on insert", () => {
    const q = nv(m, req({ title: "x" }, { id: 7 }), "insert");
    const i = q.names.indexOf("created_by");
    assert.ok(i > -1);
    assert.equal(q.values[i], 7);
    assert.equal(q.values[q.names.indexOf("updated_by")], 7);
  });

  it("sets only updated_by on update", () => {
    const q = nv(m, req({ title: "x" }, { id: 9 }), "update");
    assert.ok(q.names.some((n) => n?.startsWith('"updated_by"=')));
    assert.ok(!q.names.some((n) => n?.includes("created_by")));
    assert.ok(q.values.includes(9));
  });

  it("ignores who-is values sent by the client", () => {
    const q = nv(
      m,
      req({ title: "x", created_by: 1, updated_by: 1 }, { id: 7 }),
      "insert",
    );
    assert.equal(q.names.filter((n) => n === "created_by").length, 1);
    assert.equal(q.values[q.names.indexOf("created_by")], 7);
  });

  it("sets nothing w/o logged-in user, or when the option is off", () => {
    let q = nv(m, req({ title: "x" }), "insert");
    assert.ok(!q.names.includes("created_by"));
    config.wWhoIs = false;
    try {
      q = nv(m, req({ title: "x" }, { id: 7 }), "insert");
      assert.ok(!q.names.includes("created_by"));
    } finally {
      config.wWhoIs = true;
    }
  });

  it("returns the names of the users w/ one record", () => {
    const q = crudModule.SQLgetOne("1", m)!;
    assert.match(q.sql, /AS created_by_txt/);
    assert.match(q.sql, /AS updated_by_txt/);
    assert.match(q.sql, /evol_user u WHERE u\.id = t1\.created_by/);
  });
});
