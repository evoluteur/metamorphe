import { describe, it } from "node:test";
import assert from "node:assert/strict";
import chartsModule from "../src/charts.ts";
import "./fixtures/models/index.ts";
import { getModel } from "../src/model-manager.ts";

// The test model has all field types: text, lov, boolean, integer, decimal, money, date, etc.
const m = getModel("test")!;

describe("SQLchartField", () => {
  it("returns 404 error for unknown field", () => {
    const result = chartsModule.SQLchartField(m, "nonexistent");
    assert.ok(result.errorMessage);
    assert.equal(result.errorCode, 404);
    assert.equal(result.sql, undefined);
  });
  it("returns 400 error for non-chartable textmultiline field", () => {
    const result = chartsModule.SQLchartField(m, "textmultiline");
    assert.ok(result.errorMessage);
    assert.equal(result.errorCode, 400);
  });
  it("returns 400 error for non-chartable time field", () => {
    const result = chartsModule.SQLchartField(m, "time");
    assert.ok(result.errorMessage);
    assert.equal(result.errorCode, 400);
  });
  it("returns 400 error for non-chartable image field", () => {
    const result = chartsModule.SQLchartField(m, "image");
    assert.ok(result.errorMessage);
    assert.equal(result.errorCode, 400);
  });
  it("generates SQL for boolean field with CASE labels", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "boolean");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes("CASE"));
    assert.ok(sql!.includes("'Yes'"));
    assert.ok(sql!.includes("'No'"));
    assert.ok(sql!.includes("GROUP BY"));
  });
  it("generates SQL for integer field by value or by range", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "integer");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes('"f_integer"'));
    assert.ok(sql!.includes("GROUP BY"));
    // - by value w/ few values, else by range ("from", "to")
    assert.match(sql!, /nd <= \d+/);
    assert.ok(sql!.includes('AS "from"'));
  });
  it("generates SQL for date field by month, year or decade", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "date");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes("date_trunc(u.unit"));
    assert.ok(sql!.includes("'decade'"));
  });
  it("text: the most frequent values and Other", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "name");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes("'_other'"));
  });
  it("text w/ many values: each value", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "tags");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes('unnest(t1."f_tags")'));
    assert.ok(sql!.includes("'_other'"));
  });
  it("split by a second field (_by): a lov or a boolean", () => {
    const byBool = chartsModule.SQLchartField(m, "lov", { _by: "boolean" });
    assert.ok(!byBool.errorMessage, String(byBool.errorMessage));
    assert.match(byBool.sql!, /CASE WHEN t1\."f_boolean" THEN 1 ELSE 0 END/);
    assert.match(byBool.sql!, /GROUP BY .+by_id, by_label/);
    const byLov = chartsModule.SQLchartField(m, "boolean", { _by: "lov" });
    assert.ok(!byLov.errorMessage, String(byLov.errorMessage));
    assert.ok(byLov.sql!.includes("AS tb ON"));
    // - not by a text, nor by itself
    assert.equal(
      chartsModule.SQLchartField(m, "lov", { _by: "name" }).errorCode,
      400,
    );
    assert.equal(
      chartsModule.SQLchartField(m, "lov", { _by: "lov" }).errorCode,
      400,
    );
  });
  it("w/o _by: by_id and by_label are null", () => {
    const { sql } = chartsModule.SQLchartField(m, "boolean");
    assert.ok(sql!.includes("NULL::text AS by_id"));
  });
  it("generates SQL for decimal field", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "decimal");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes('"f_decimal"'));
  });
  it("generates SQL for lov field with LEFT JOIN on lovTable", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(m, "lov");
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes("LEFT JOIN"));
    assert.ok(sql!.includes('"z_test_flavor"'));
    assert.ok(sql!.includes("GROUP BY t2.id"));
  });
  it("SQL ends with ORDER BY label ASC", () => {
    const { sql } = chartsModule.SQLchartField(m, "boolean");
    assert.ok(sql!.includes("ORDER BY label ASC"));
  });
  it("SQL of lov includes LIMIT", () => {
    const { sql } = chartsModule.SQLchartField(m, "lov");
    assert.match(sql!, /LIMIT \d+/);
  });
  it("has no WHERE clause and no params without filters", () => {
    const { sql, params } = chartsModule.SQLchartField(m, "boolean");
    assert.ok(!sql!.includes("WHERE"));
    assert.deepEqual(params, []);
  });
  it("adds parameterized filters before GROUP BY", () => {
    const { sql, params } = chartsModule.SQLchartField(m, "boolean", {
      name: "ct.abc",
      integer: "gt.5",
    });
    assert.match(sql!, /WHERE .+ GROUP BY/);
    assert.ok(sql!.includes('t1."name"'));
    assert.ok(sql!.includes('t1."f_integer">$2'));
    assert.ok(!sql!.includes("abc"), "values must not be in the SQL text");
    assert.deepEqual(params, ["%abc%", "5"]);
  });
  it("adds filters on lov charts after the LEFT JOIN", () => {
    const { sql, params } = chartsModule.SQLchartField(m, "lov", {
      boolean: "1",
    });
    assert.match(sql!, /LEFT JOIN .+ WHERE .+ GROUP BY t2\.id/);
    assert.deepEqual(params, []);
  });
  it("adds the search across searchFields", () => {
    const { sql, params } = chartsModule.SQLchartField(m, "boolean", {
      search: "foo",
    });
    assert.match(sql!, /WHERE \(.+ OR .+\) GROUP BY/);
    assert.deepEqual(params, ["%foo%"]);
  });
  it("ignores reserved and unknown query params", () => {
    const { sql } = chartsModule.SQLchartField(m, "boolean", {
      order: "name.asc",
      page: "2",
      nope: "eq.1",
    });
    assert.ok(!sql!.includes("WHERE"));
  });
});

describe("SQLchartField: number of records of a collection", () => {
  const album = getModel("album")!;
  it("counts the records of the collection of each record", () => {
    const { sql, errorMessage } = chartsModule.SQLchartField(
      album,
      "_count_music_track",
    );
    assert.ok(!errorMessage, `unexpected error: ${errorMessage}`);
    assert.ok(sql!.includes('FROM "'));
    assert.ok(sql!.includes('"music_track" AS c1'));
    assert.ok(sql!.includes("c1.album_id") || sql!.includes('c1."album_id"'));
    // - a number: by value or by range
    assert.ok(sql!.includes("::numeric AS v"));
  });
  it("refuses unknown collections", () => {
    const r = chartsModule.SQLchartField(album, "_count_nope");
    assert.equal(r.errorCode, 404);
  });
});
