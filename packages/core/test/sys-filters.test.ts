import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sqlUsersLov, sysFilterField } from "../src/sys-filters.ts";
import config from "../src/config.ts";
import type { Model } from "../src/types.ts";

const m = { id: "todo", schemaTable: '"s"."task"' } as Model;

describe("sysFilterField", () => {
  it("knows the system columns only", () => {
    if (config.wTimestamp) {
      assert.equal(sysFilterField(m, "_created_at")?.column, config.createdDateColumn);
      assert.equal(sysFilterField(m, "_updated_at")?.type, "datetime");
    }
    if (config.wWhoIs) {
      assert.equal(sysFilterField(m, "_created_by")?.column, "created_by");
      assert.equal(sysFilterField(m, "_updated_by")?.type, "lov");
    }
    assert.equal(sysFilterField(m, "created_at"), undefined);
    assert.equal(sysFilterField(m, "_other"), undefined);
  });
  it("none for models w/ a data source", () => {
    const ds = { ...m, dataSource: { type: "csv" } } as unknown as Model;
    assert.equal(sysFilterField(ds, "_created_by"), undefined);
  });
});

describe("sqlUsersLov", () => {
  it("lists the users of the records", () => {
    const sql = sqlUsersLov(m, "created_by", ["t1.deleted_at IS NULL"], 100);
    assert.ok(sql.includes('JOIN "' + config.schema + '".evol_user AS u ON u.id = t1."created_by"'));
    assert.ok(sql.includes("WHERE t1.deleted_at IS NULL"));
    assert.ok(sql.includes("LIMIT 100"));
  });
});
