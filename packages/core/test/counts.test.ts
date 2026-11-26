import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "./fixtures/models/index.ts";
import { sqlCounts } from "../src/counts.ts";
import { getModel } from "../src/model-manager.ts";

describe("counts", () => {
  it("counts the records and their comments", () => {
    const m = getModel("todo")!;
    const q = sqlCounts(m, { id: 7, role: "viewer" });
    assert.ok(q.sql.startsWith("SELECT count(*)::integer AS records"));
    assert.ok(q.sql.includes("evol_comment AS cm"));
    assert.ok(q.sql.includes(` FROM ${m.schemaTable} AS t1`));
    // - the object is a parameter, not in the SQL text
    assert.ok(q.params.includes("todo"));
  });
  it("w/o the comments", () => {
    const q = sqlCounts(getModel("todo")!, undefined, false);
    assert.ok(!q.sql.includes("evol_comment"));
    assert.ok(q.sql.includes("null::integer AS comments"));
  });
});
