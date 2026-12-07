// - the end-points answer w/ the data of core (JSON, headers, errors): the
// - database is a fake (db.conn), no Postgres needed
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import "../../../core/test/fixtures/models/index.ts";
import { db } from "@metamorphe/core/db";
import { getMany } from "../../scripts/list.ts";
import { lovOne } from "../../scripts/lov.ts";
import { getChart } from "../../scripts/charts.ts";
import { getStats } from "../../scripts/stats.ts";
import crud from "../../scripts/crud.ts";
import comments from "../../scripts/comments.ts";
import favorites from "../../scripts/favorites.ts";
import tags from "../../scripts/tags.ts";

// - fake database: answers each query w/ the next rows
let answers: unknown[] = [];
const sqls: string[] = [];
const next = (sql: string) => {
  sqls.push(sql);
  return Promise.resolve(answers.shift());
};
const fail = (sql: string) => {
  sqls.push(sql);
  return Promise.reject(new Error("boom"));
};
const fakeConn = (fn = next) =>
  ({
    one: (sql: string) =>
      fn(sql).then((d) => {
        if (d == null) throw new Error("No data returned from the query.");
        return d;
      }),
    many: (sql: string) =>
      fn(sql).then((d) => {
        if (!d || !(d as unknown[]).length) {
          throw new Error("No data returned from the query.");
        }
        return d;
      }),
    oneOrNone: (sql: string) => fn(sql).then((d) => d ?? null),
    manyOrNone: (sql: string) => fn(sql).then((d) => d ?? []),
    none: (sql: string) => fn(sql).then(() => null),
  }) as unknown as typeof db.conn;

// - fake request and response
const reqOf = (r: Partial<Request>) =>
  ({ params: {}, query: {}, body: {}, user: null, role: "admin", ...r }) as Request;
const resOf = () => {
  const out: { status: number; body?: unknown; headers: Record<string, unknown> } =
    { status: 200, headers: {} };
  const res = {
    status(n: number) {
      out.status = n;
      return res;
    },
    json(b: unknown) {
      out.body = b;
      return res;
    },
    setHeader(k: string, v: unknown) {
      out.headers[k] = v;
    },
  };
  return { res: res as unknown as Response, out };
};

beforeEach(() => {
  answers = [];
  sqls.length = 0;
  db.conn = fakeConn();
});

describe("end-points w/ core", () => {
  it("list: { rows, total } (the count is not in the rows)", async () => {
    answers = [[{ id: 1, title: "a", _full_count: 12 }]];
    const { res, out } = resOf();
    await getMany(reqOf({ params: { entity: "todo" } }), res);
    assert.deepEqual(out.body, { rows: [{ id: 1, title: "a" }], total: 12 });
    assert.match(sqls[0], /FROM "[^"]+"\."task" AS t1/);
    assert.equal(sqls.length, 1);
  });

  it("list: w/ filters, the total of all the records too", async () => {
    answers = [[{ id: 1, title: "a", _full_count: 3 }], { n: 40 }];
    const { res, out } = resOf();
    await getMany(reqOf({ params: { entity: "todo" }, query: { search: "a" } }), res);
    assert.deepEqual(out.body, { rows: [{ id: 1, title: "a" }], total: 3, totalAll: 40 });
    assert.match(sqls[1], /^SELECT count\(\*\)::integer AS n FROM/);
    assert.doesNotMatch(sqls[1], /ILIKE/);
  });

  it("list: no rows; after the last page, the total is still given", async () => {
    const empty = resOf();
    await getMany(reqOf({ params: { entity: "todo" } }), empty.res);
    assert.deepEqual(empty.out.body, { rows: [], total: 0 });
    answers = [[], { n: 25 }];
    const after = resOf();
    await getMany(reqOf({ params: { entity: "todo" }, query: { page: "9" } }), after.res);
    assert.deepEqual(after.out.body, { rows: [], total: 25 });
  });

  it("list: JSON export (format=json), an array of records w/o pages", async () => {
    answers = [[{ id: 1, title: "a" }, { id: 2, title: "b" }]];
    const { res, out } = resOf();
    await getMany(
      reqOf({ params: { entity: "todo" }, query: { format: "json", page: "3" } }),
      res,
    );
    assert.deepEqual(out.body, [
      { id: 1, title: "a" },
      { id: 2, title: "b" },
    ]);
    assert.equal(out.headers["Content-Disposition"], 'attachment; filename="todo.json"');
    assert.match(sqls[0], /LIMIT 10000/);
    assert.doesNotMatch(sqls[0], /OFFSET [1-9]/);
    assert.doesNotMatch(sqls[0], /_full_count/);
  });

  it("list: unknown model is a 404", async () => {
    const { res, out } = resOf();
    await getMany(reqOf({ params: { entity: "nope" } }), res);
    assert.equal(out.status, 404);
    assert.deepEqual(out.body, { error: 'Model not found: "nope"' });
  });

  it("database errors are a 500", async () => {
    db.conn = fakeConn(fail);
    const { res, out } = resOf();
    await getMany(reqOf({ params: { entity: "todo" } }), res);
    assert.equal(out.status, 500);
    assert.deepEqual(out.body, { error: "Database error - boom" });
  });

  it("one record, or null", async () => {
    answers = [{ id: 3, title: "x" }];
    const one = resOf();
    await crud.getOne(reqOf({ params: { entity: "todo", id: "3" } }), one.res);
    assert.deepEqual(one.out.body, { id: 3, title: "x" });
    const none = resOf();
    await crud.getOne(reqOf({ params: { entity: "todo", id: "4" } }), none.res);
    assert.equal(none.out.body, null);
    const bad = resOf();
    await crud.getOne(reqOf({ params: { entity: "todo", id: "x" } }), bad.res);
    assert.equal(bad.out.status, 400);
  });

  it("one record w/ its collections", async () => {
    answers = [{ id: 1, name: "Prince" }, [{ id: 7, title: "Purple Rain" }]];
    const { res, out } = resOf();
    await crud.getOne(reqOf({ params: { entity: "artist", id: "1" } }), res);
    const body = out.body as Record<string, unknown>;
    assert.equal(body.name, "Prince");
    assert.ok(body.collections);
  });

  it("lov, chart, stats", async () => {
    answers = [[{ id: 1, text: "Home" }]];
    const l = resOf();
    await lovOne(reqOf({ params: { entity: "todo", field: "category" } }), l.res);
    assert.deepEqual(l.out.body, [{ id: 1, text: "Home" }]);

    answers = [[{ id: 1, label: "Home", value: 3 }]];
    const c = resOf();
    await getChart(reqOf({ params: { entity: "todo", field: "category" } }), c.res);
    assert.deepEqual(c.out.body, [{ id: 1, label: "Home", value: 3 }]);
    const c2 = resOf();
    await getChart(reqOf({ params: { entity: "todo", field: "description" } }), c2.res);
    assert.equal(c2.out.status, 400);

    const ns = resOf();
    await getStats(reqOf({ params: { entity: "todo" } }), ns.res);
    assert.equal(ns.out.status, 400); // - noStats

    answers = [{ count: 5 }];
    const s = resOf();
    await getStats(reqOf({ params: { entity: "test" } }), s.res);
    assert.equal((s.out.body as { count: number }).count, 5);
  });

  it("comments: list, add (login needed), errors", async () => {
    const user = { id: 5, email: "a@b.c", role: "viewer" as const };
    answers = [{ id: 3 }, [{ id: 1, body: "hi", created_by: 5 }]];
    const l = resOf();
    await comments.getComments(
      reqOf({ params: { entity: "todo", id: "3" }, user, role: "viewer" }),
      l.res,
    );
    assert.deepEqual(l.out.body, [
      { id: 1, body: "hi", created_by: 5, can_delete: true, can_edit: true },
    ]);

    const anon = resOf();
    await comments.addComment(
      reqOf({ params: { entity: "todo", id: "3" }, body: { body: "x" } }),
      anon.res,
    );
    assert.equal(anon.out.status, 401);

    answers = [{ id: 3 }, { id: 9 }];
    const a = resOf();
    await comments.addComment(
      reqOf({ params: { entity: "todo", id: "3" }, body: { body: "x" }, user }),
      a.res,
    );
    assert.equal(a.out.status, 201);
    assert.deepEqual(a.out.body, { id: 9 });
  });

  it("favorites and tags: missing tables and database errors", async () => {
    const user = { id: 5, email: "a@b.c", role: "editor" as const };
    const anon = resOf();
    await favorites.getFavorite(
      reqOf({ params: { entity: "todo", id: "3" } }),
      anon.res,
    );
    assert.deepEqual(anon.out.body, { favorite: false });

    const missing = Object.assign(new Error("no table"), { code: "42P01" });
    db.conn = fakeConn((sql) => {
      sqls.push(sql);
      return Promise.reject(missing);
    });
    const t = resOf();
    await tags.getTags(reqOf({ params: { entity: "todo", id: "3" }, user }), t.res);
    assert.equal(t.out.status, 404);
    assert.deepEqual(t.out.body, { error: "Tags are not set up (table evol_tag)." });

    db.conn = fakeConn(fail);
    const f = resOf();
    await favorites.addFavorite(
      reqOf({ params: { entity: "todo", id: "3" }, user }),
      f.res,
    );
    assert.equal(f.out.status, 500);
    assert.deepEqual(f.out.body, { error: "Database error: boom" });
  });

  it("insert, update, delete", async () => {
    const user = { id: 5, email: "a@b.c", role: "admin" as const };
    const inv = resOf();
    await crud.insertOne(
      reqOf({ params: { entity: "todo" }, body: { title: "" }, user }),
      inv.res,
    );
    assert.equal(inv.out.status, 400);
    assert.equal((inv.out.body as { error: string }).error, "Invalid record");
    assert.ok((inv.out.body as { invalids: unknown[] }).invalids.length);

    answers = [{ id: 8, title: "new" }];
    const ins = resOf();
    await crud.insertOne(
      reqOf({ params: { entity: "todo" }, body: { title: "new", priority: 1 }, user }),
      ins.res,
    );
    assert.deepEqual(ins.out.body, { id: 8, title: "new" });
    assert.match(sqls[0], /^INSERT INTO /);

    const upd = resOf();
    await crud.updateOne(
      reqOf({ params: { entity: "todo", id: "8" }, body: { title: "x" }, user }),
      upd.res,
    );
    assert.equal(upd.out.status, 404);

    answers = [{ id: 8 }];
    const del = resOf();
    await crud.deleteX(reqOf({ params: { entity: "todo", id: "8" }, user }), del.res);
    assert.deepEqual(del.out.body, { id: 8 });
    assert.match(sqls[sqls.length - 1], /^DELETE FROM /);
  });
});
