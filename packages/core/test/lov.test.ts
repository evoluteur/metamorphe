import { describe, it } from "node:test";
import assert from "node:assert/strict";
import lovModule from "../src/lov.ts";
import config from "../src/config.ts";

// - the schema of the tables (packages/shared/db-config.ts, or env DB_SCHEMA)
const S = `"${config.schema}"`;

describe("SQLlovOne", () => {
  it("generates basic select with default name column", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category" });
    assert.ok(sql.includes('SELECT id, "name" as text'));
    assert.ok(sql.includes(`FROM ${S}."task_category"`));
    assert.ok(!sql.includes("ILIKE"));
  });
  it("uses custom lovColumn", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category", lovColumn: "label" });
    assert.ok(sql.includes('"label" as text'));
    assert.ok(!sql.includes('"name" as text'));
  });
  it("adds icon column when lovIcon is true", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category", lovIcon: true });
    assert.ok(sql.includes(", icon"));
  });
  it("omits icon column when lovIcon is false", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category", lovIcon: false });
    assert.ok(!sql.includes("icon"));
  });
  it("adds ILIKE filter when search is provided", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category" }, "work");
    assert.ok(sql.includes('WHERE "name" ILIKE $1'));
  });
  it("orders by UPPER of the label column", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category" });
    assert.ok(sql.includes('ORDER BY UPPER("name") ASC'));
  });
  it("applies LIMIT from config", () => {
    const sql = lovModule.SQLlovOne({ lovTable: "task_category" });
    assert.match(sql, /LIMIT \d+/);
  });
});

describe("lovAdd", async () => {
  await import("./fixtures/models/index.ts");
  const { db } = await import("../src/db.ts");
  const { getModel } = await import("../src/model-manager.ts");
  const sqls: { sql: string; values: unknown }[] = [];
  const conn = {
    many: async (sql: string, values: unknown) => {
      sqls.push({ sql, values });
      return sql.startsWith("SELECT")
        ? [
            { id: 4, text: "Herb" },
            { id: 9, text: "Tropical" },
          ]
        : [];
    },
  };

  it("adds the missing values (case ignored, in order), returns all their ids", async () => {
    const saved = db.conn;
    db.conn = conn as unknown as typeof db.conn;
    sqls.length = 0;
    const t = getModel("todo")!.fieldsH!.category.lovTable;
    const rows = await lovModule.lovAdd({
      entity: "todo",
      field: "category",
      names: [" Herb ", "Tropical", "herb", ""],
    });
    db.conn = saved;
    assert.deepEqual(rows, [
      { id: 4, text: "Herb" },
      { id: 9, text: "Tropical" },
    ]);
    assert.equal(sqls.length, 2);
    assert.match(sqls[0].sql, new RegExp(`INSERT INTO ${S}\\."${t}"`));
    assert.match(sqls[0].sql, /WHERE NOT EXISTS/);
    assert.deepEqual(sqls[0].values, [["Herb", "Tropical"]]);
    assert.deepEqual(sqls[1].values, [["HERB", "TROPICAL"]]);
  });

  it("refuses unknown objects, fields that are not lists, and bad names", async () => {
    await assert.rejects(lovModule.lovAdd({ entity: "nope", field: "x", names: [] }), /not found/);
    await assert.rejects(lovModule.lovAdd({ entity: "todo", field: "title", names: [] }), /not a list/);
    await assert.rejects(lovModule.lovAdd({ entity: "todo", field: "category", names: "x" }), /list of texts/);
  });
});
