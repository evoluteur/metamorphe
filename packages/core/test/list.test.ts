import { describe, it } from "node:test";
import assert from "node:assert/strict";
import listModule from "../src/list.ts";
import sqls from "../src/sql-select.ts";
import "./fixtures/models/index.ts";
import { getModel } from "../src/model-manager.ts";
import type { ManyRequest } from "../src/list.ts";
import config from "../src/config.ts";

const m = getModel("test")!;

const req = (query: Record<string, string> = {}): ManyRequest => ({ query });

describe("SQLgetMany", () => {
  it("returns a query object with required keys", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    assert.ok(typeof q.select === "string");
    assert.ok(typeof q.from === "string");
    assert.ok(Array.isArray(q.where));
    assert.ok(typeof q.limit === "number");
  });
  it("FROM clause contains the model table", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    assert.ok(q.from.includes('"z_test"'));
  });
  it("SELECT starts with primary key as id", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    assert.ok(q.select.startsWith("t1.id as id"));
  });
  it("builds full SQL via sqlQuery", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    const sql = sqls.sqlQuery(q);
    assert.ok(sql.startsWith("SELECT"));
    assert.ok(sql.includes("FROM"));
    assert.ok(sql.includes("LIMIT"));
  });
  it("includes count when wCount is true", () => {
    const q = listModule.SQLgetMany(m, req(), false, true);
    assert.ok(q.select.includes("_full_count"));
  });
  it("counts the filtered records, not the whole table", () => {
    const q = listModule.SQLgetMany(m, req({ search: "hello" }), false, true);
    assert.ok(q.where.length > 0);
    assert.ok(q.select.includes("count(*) OVER()::integer AS _full_count"));
    // - a window count, not a sub-select per row
    assert.ok(!/\(SELECT count\(\*\)[^)]*\) AS _full_count/.test(q.select));
  });
  it("counts the records of the first collection (list view only)", () => {
    const artist = getModel("artist")!;
    const c = artist.collections![0];
    const q = listModule.SQLgetMany(artist, req(), false, true);
    assert.ok(q.select.includes("AS _collec_count"));
    assert.ok(q.select.includes(`c1."${c.column}"=t1.${artist.pKey}`));
    const csv = listModule.SQLgetMany(artist, req(), true, false);
    assert.ok(!csv.select.includes("_collec_count"));
    // - models w/o collections have no count
    const q2 = listModule.SQLgetMany({ ...m, collections: undefined }, req(), false, true);
    assert.ok(!q2.select.includes("_collec_count"));
  });
  it("counts the comments of each record (list view only)", () => {
    const q = listModule.SQLgetMany(m, req(), false, true);
    assert.ok(q.select.includes("AS _comment_count"));
    assert.ok(q.select.includes(`cm.record_id=t1.${m.pKey}`));
    // - the object is a parameter, not part of the SQL text
    assert.ok(q.params.includes(m.id));
    assert.ok(!q.select.includes(`'${m.id}'`));
    const csv = listModule.SQLgetMany(m, req(), true, false);
    assert.ok(!csv.select.includes("_comment_count"));
  });
  it("tells if each record is a favorite of the user (list view only)", () => {
    const q = listModule.SQLgetMany(m, { ...req(), user: { id: 7 } } as never, false, true);
    assert.ok(q.select.includes("evol_favorite AS fv"));
    assert.ok(q.select.includes("AS _favorite"));
    assert.ok(q.params.includes(7));
    const csv = listModule.SQLgetMany(m, req(), true, false);
    assert.ok(!csv.select.includes("_favorite"));
  });
  it("omits count when wCount is false", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    assert.ok(!q.select.includes("_full_count"));
  });
  it("applies search param to WHERE clause", () => {
    const q = listModule.SQLgetMany(m, req({ search: "hello" }), false, false);
    assert.ok(q.where.length > 0);
    assert.ok(q.params.length > 0);
  });
  it("uses CSV size limit for isCSV=true", () => {
    const qNormal = listModule.SQLgetMany(m, req(), false, false);
    const qCSV = listModule.SQLgetMany(m, req({ format: "csv" }), true, false);
    assert.ok(qCSV.limit >= qNormal.limit);
  });
  it("applies page offset", () => {
    const q = listModule.SQLgetMany(m, req({ page: "2", pageSize: "10" }), false, false);
    assert.equal(q.offset, 20);
  });
  it("zero offset for page 0", () => {
    const q = listModule.SQLgetMany(m, req({ page: "0" }), false, false);
    assert.equal(q.offset, 0);
  });
  it("ORDER BY defaults to '2 ASC' when no order param", () => {
    const q = listModule.SQLgetMany(m, req(), false, false);
    assert.equal(q.order, "2 ASC");
  });
  it("applies ORDER BY from query param", () => {
    const q = listModule.SQLgetMany(m, req({ order: "name.asc" }), false, false);
    assert.ok(q.order.length > 0);
    assert.ok(!q.order.includes("2 ASC"));
  });
});

describe("SQLgetMany - input limits and filters", () => {
  const todo = getModel("todo")!;

  it("caps pageSize at maxPageSize", () => {
    const q = listModule.SQLgetMany(todo, req({ pageSize: "10000000" }), false, false);
    assert.equal(q.limit, config.maxPageSize);
  });
  it("falls back to the default for a non-numeric pageSize", () => {
    const q = listModule.SQLgetMany(todo, req({ pageSize: "abc" }), false, false);
    assert.equal(q.limit, config.pageSize);
    assert.ok(!sqls.sqlQuery(q).includes("NaN"));
  });
  it("ignores a negative page", () => {
    const q = listModule.SQLgetMany(todo, req({ page: "-3" }), false, false);
    assert.equal(q.offset, 0);
  });
  it("escapes wildcards in search", () => {
    const q = listModule.SQLgetMany(todo, req({ search: "100%_off" }), false, false);
    assert.ok(q.params.includes("%100\\%\\_off%"));
  });
  // - the last 3 params: the object (comments), the object and the user (favorites)
  it("escapes wildcards in ct / sw / fw filters", () => {
    // - (the last parameter is the object, for the count of comments)
    const ct = listModule.SQLgetMany(todo, req({ title: "ct.50%" }), false, false);
    assert.deepEqual(ct.params.slice(0, -3), ["%50\\%%"]);
    const sw = listModule.SQLgetMany(todo, req({ title: "sw.a_b" }), false, false);
    assert.deepEqual(sw.params.slice(0, -3), ["a\\_b%"]);
    const fw = listModule.SQLgetMany(todo, req({ title: "fw.a_b" }), false, false);
    assert.deepEqual(fw.params.slice(0, -3), ["%a\\_b"]);
  });
  it("keeps dots in filter values", () => {
    const q = listModule.SQLgetMany(todo, req({ title: "ct.v1.2.3" }), false, false);
    assert.deepEqual(q.params.slice(0, -3), ["%v1.2.3%"]);
  });
  it("supports the nct (does not contain) filter", () => {
    const q = listModule.SQLgetMany(todo, req({ title: "nct.draft" }), false, false);
    assert.deepEqual(q.params.slice(0, -3), ["%draft%"]);
    assert.ok(q.where.some((w) => w.includes("NOT") && w.includes("ILIKE")));
  });
});
