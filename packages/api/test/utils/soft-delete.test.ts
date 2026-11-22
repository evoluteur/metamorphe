import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "../fixtures/models/index.ts";
import { getModel, setModel } from "../../scripts/utils/model-manager.ts";
import {
  isSoftDelete,
  sqlNotDeleted,
  sqlSoftDelete,
} from "../../scripts/utils/soft-delete.ts";
import { diffModels, sqlCreateTable } from "../../scripts/utils/ddl.ts";
import {
  normalizeModel,
  validateModel,
} from "../../scripts/utils/model-validate.ts";
import crud from "../../scripts/crud.ts";
import { sqlFilters } from "../../scripts/list.ts";
import lovModule from "../../scripts/lov.ts";
import { sqlRecordVisible } from "../../scripts/comments.ts";
import type { Model } from "../../scripts/types.ts";

// - a model w/ soft delete (todo w/ softDelete)
setModel({ ...structuredClone(getModel("todo")!), id: "soft", softDelete: true });
const soft = getModel("soft")!;
const todo = getModel("todo")!;

describe("soft delete", () => {
  it("is a property of the model", () => {
    assert.equal(isSoftDelete(soft), true);
    assert.equal(isSoftDelete("soft"), true);
    assert.equal(isSoftDelete(todo), false);
    assert.equal(sqlNotDeleted(todo), null);
    assert.equal(sqlNotDeleted(soft), "t1.deleted_at IS NULL");
    assert.equal(sqlNotDeleted(soft, ""), "deleted_at IS NULL");
  });

  it("deleting flags the records", () => {
    const sql = sqlSoftDelete(soft, ["1", "2"]);
    assert.match(sql, /^UPDATE .* SET deleted_at=timezone\('utc', now\(\)\)/);
    assert.match(sql, /IN\(\$1,\$2\) AND t1\.deleted_at IS NULL$/);
    assert.ok(!sql.includes("DELETE"));
  });

  it("deleted records are not read", () => {
    assert.match(crud.SQLgetOne("1", soft)!.sql, /deleted_at IS NULL/);
    assert.ok(!crud.SQLgetOne("1", todo)!.sql.includes("deleted_at"));
    assert.deepEqual(sqlFilters(soft, {}, []), ["t1.deleted_at IS NULL"]);
    assert.deepEqual(sqlFilters(todo, {}, []), []);
    assert.match(sqlRecordVisible(soft, "1").sql, /deleted_at IS NULL/);
  });

  it("nor in the lists of values of the object", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task", object: "soft" });
    assert.match(sql, /WHERE deleted_at IS NULL/);
    const sql2 = lovModule.SQLlovOne({ lovTable: "task", object: "todo" });
    assert.ok(!sql2.includes("deleted_at"));
  });

  it("the table has the column", () => {
    const m = normalizeModel({
      id: "book",
      name: "book",
      namePlural: "books",
      softDelete: true,
      fields: [{ id: "title", type: "text", label: "Title" }],
    } as Model);
    assert.match(sqlCreateTable(m), /deleted_at timestamp without time zone/);
    const old = { ...m, softDelete: false };
    assert.match(diffModels(old, m).sql.join(""), /ADD COLUMN IF NOT EXISTS deleted_at/);
    assert.equal(diffModels(m, old).warnings.length, 1);
  });

  it("is a boolean", () => {
    const { invalids } = validateModel({
      ...structuredClone(todo),
      softDelete: "yes",
    } as unknown as Model);
    assert.ok(invalids.some((i) => i.id === "softDelete"));
  });
});
