import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crudModule from "../src/records.ts";
import "./fixtures/models/index.ts";
import { getModel } from "../src/model-manager.ts";

const m = getModel("test")!;

describe("SQLgetSome", () => {
  it("returns null w/o a valid id", () => {
    assert.equal(crudModule.SQLgetSome([], m), null);
    assert.equal(crudModule.SQLgetSome(["abc", "0", "1.5"], m), null);
  });
  it("selects the records by ids (valid ones, once), in their order", () => {
    const q = crudModule.SQLgetSome(["7", "x", "3", "7"], m)!;
    assert.deepEqual(q.sqlParams, [[7, 3], "test", null]);
    assert.ok(q.sql.includes("WHERE t1.id = ANY($1::integer[])"));
    assert.ok(q.sql.includes("ORDER BY array_position($1::integer[], t1.id)"));
    assert.ok(q.sql.includes('"z_test"'));
  });
  it("has the fields of SQLgetOne, w/ comments and favorite", () => {
    const one = crudModule.SQLgetOne("1", m)!.sql;
    const some = crudModule.SQLgetSome(["1"], m)!.sql;
    assert.ok(some.startsWith(one.split(" FROM ")[0]));
    assert.match(some, /AS _comment_count/);
    assert.match(
      some,
      /fv\.created_by IS NOT DISTINCT FROM \$3\) AS _favorite/,
    );
  });
  it("w/ the number of records of each collection", () => {
    const album = getModel("album")!;
    assert.ok(album.collections?.length);
    const q = crudModule.SQLgetSome(["1"], album)!;
    album.collections!.forEach((c) =>
      assert.ok(q.sql.includes(`AS "_count_${c.id}"`), c.id),
    );
  });
  it("at most 100 records", () => {
    const ids = Array.from({ length: 150 }, (_, i) => String(i + 1));
    const q = crudModule.SQLgetSome(ids, m)!;
    assert.equal((q.sqlParams[0] as number[]).length, 100);
  });
});

describe("SQLgetOne", () => {
  it("returns null for non-numeric id", () => {
    assert.equal(crudModule.SQLgetOne("abc", m), null);
  });
  it("returns null for id '0'", () => {
    assert.equal(crudModule.SQLgetOne("0", m), null);
  });
  it("returns null for empty string id", () => {
    assert.equal(crudModule.SQLgetOne("", m), null);
  });
  it("returns sql and sqlParams for a valid numeric id", () => {
    const result = crudModule.SQLgetOne("42", m);
    assert.ok(result);
    assert.ok(typeof result.sql === "string");
    assert.deepEqual(result.sqlParams, ["42"]);
  });
  it("SQL selects from the model's table", () => {
    const result = crudModule.SQLgetOne("1", m);
    assert.ok(result!.sql.includes('"z_test"'));
  });
  it("SQL uses t1 alias for the main table", () => {
    const result = crudModule.SQLgetOne("1", m);
    assert.ok(result!.sql.includes("AS t1"));
  });
  it("SQL filters by primary key with $1 param", () => {
    const result = crudModule.SQLgetOne("1", m);
    assert.ok(result!.sql.includes("WHERE t1.id=$1"));
  });
  it("SQL has LIMIT 1", () => {
    const result = crudModule.SQLgetOne("1", m);
    assert.ok(result!.sql.includes("LIMIT 1"));
  });
  it("SQL joins lov tables", () => {
    const result = crudModule.SQLgetOne("1", m);
    assert.ok(result!.sql.includes("LEFT JOIN"));
  });
  it("SQL includes id in SELECT", () => {
    const result = crudModule.SQLgetOne("5", m);
    assert.ok(result!.sql.startsWith("SELECT t1.id as id"));
  });
});

describe("SQLinsert", () => {
  const todo = getModel("todo")!;
  it("inserts the fields given, w/ parameters", () => {
    const q = crudModule.SQLinsert(todo, { title: "a'b", priority: 1 }, 1)!;
    assert.ok("sql" in q);
    assert.match(q.sql, /^INSERT INTO .*"title".* values\(\$1/);
    assert.ok(q.values.includes("a'b"));
    assert.ok(!q.sql.includes("a'b"));
  });
  it("answers the invalid fields", () => {
    const q = crudModule.SQLinsert(todo, { title: "" }, 1)!;
    assert.ok("invalids" in q);
  });
});

describe("insertMany (before the database)", () => {
  it("refuses an unknown object", async () => {
    await assert.rejects(
      crudModule.insertMany({ entity: "nope", records: [{}] }),
      { status: 404 },
    );
  });
  it("refuses no records", async () => {
    for (const records of [undefined, [], "x", { a: 1 }]) {
      await assert.rejects(
        crudModule.insertMany({ entity: "todo", records }),
        { status: 400 },
      );
    }
  });
  it("refuses too many records", async () => {
    const records = Array.from(
      { length: crudModule.insertManyMax + 1 },
      () => ({ title: "x" }),
    );
    await assert.rejects(crudModule.insertMany({ entity: "todo", records }), {
      status: 400,
    });
  });
  it("refuses the Designer objects", async () => {
    await assert.rejects(
      crudModule.insertMany({ entity: "object", records: [{}] }),
      { status: 400 },
    );
  });
  it("lists the bad records w/ their row (from 1)", async () => {
    const res = await crudModule.insertMany({
      entity: "todo",
      records: [null, { title: "" }, [1]],
    });
    assert.equal(res.inserted, 0);
    assert.deepEqual(
      res.errors.map((e) => e.row),
      [1, 2, 3],
    );
    assert.equal(res.errors[1].message, "Invalid record");
    assert.ok(res.errors[1].invalids?.length);
  });
});
