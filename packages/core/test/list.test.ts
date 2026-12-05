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
    const q2 = listModule.SQLgetMany(
      { ...m, collections: undefined },
      req(),
      false,
      true,
    );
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
    const q = listModule.SQLgetMany(
      m,
      { ...req(), user: { id: 7 } } as never,
      false,
      true,
    );
    assert.ok(q.select.includes("evol_favorite AS fv"));
    assert.ok(q.select.includes("AS _favorite"));
    assert.ok(
      q.select.includes("evol_tag AS tg") && q.select.includes("AS _tags"),
    );
    assert.ok(q.params.includes(7));
    const csv = listModule.SQLgetMany(m, req(), true, false);
    assert.ok(!csv.select.includes("_favorite"));
  });
  it("sorts by favorite (not in CSV)", () => {
    const q = listModule.SQLgetMany(
      m,
      req({ order: "_favorite.desc" }),
      false,
      true,
    );
    assert.equal(q.order, "_favorite DESC");
    // - CSV: no favorites in the selection, sorted by id
    const csv = listModule.SQLgetMany(
      m,
      req({ order: "_favorite.desc" }),
      true,
      false,
    );
    assert.equal(csv.order, "id DESC");
  });
  it("filters the favorites of the user, and by number of comments", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      m,
      { _favorite: "1", _comments: "gte.2" },
      p,
      {
        id: 7,
        role: "editor",
      },
    );
    assert.ok(
      ws.some(
        (w) =>
          w.startsWith("EXISTS (SELECT 1 FROM") && w.includes("evol_favorite"),
      ),
    );
    assert.ok(ws.some((w) => w.includes("evol_comment") && w.includes(">=")));
    assert.ok(p.includes(7) && p.includes(2));
    const p2: unknown[] = [];
    const ws2 = listModule.sqlFilters(
      m,
      { _favorite: "0", _comments: "null" },
      p2,
    );
    assert.ok(ws2.some((w) => w.startsWith("NOT EXISTS")));
    assert.ok(ws2.some((w) => w.endsWith("=0")));
    // - invalid: ignored
    assert.equal(
      listModule.sqlFilters(m, { _comments: "gt.x" }, []).length,
      listModule.sqlFilters(m, {}, []).length,
    );
  });
  it("filters by visibility (known values only)", async () => {
    const { withVisibility } = await import("../src/visibility.ts");
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      m,
      { visibility: "in.private,bad,public" },
      p,
    );
    if (withVisibility()) {
      assert.ok(ws.some((w) => w.includes("t1.visibility = ANY(")));
      assert.ok(p.some((v) => JSON.stringify(v) === '["private","public"]'));
    }
    assert.equal(
      listModule.sqlFilters(m, { visibility: "in.bad" }, []).length,
      listModule.sqlFilters(m, {}, []).length,
    );
  });
  it("filters by creation date and creator (system columns)", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      m,
      { _created_at: "gt.2026-01-01", _updated_by: "in.1,2" },
      p,
    );
    if (config.wTimestamp) {
      assert.ok(
        ws.some((w) => w.includes(`t1."${config.createdDateColumn}">$`)),
      );
      assert.ok(p.includes("2026-01-01"));
    }
    if (config.wWhoIs) {
      assert.ok(ws.some((w) => w.includes('t1."updated_by" IN ($')));
      assert.ok(p.includes("1") && p.includes("2"));
    }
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
    const q = listModule.SQLgetMany(
      m,
      req({ page: "2", pageSize: "10" }),
      false,
      false,
    );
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
    const q = listModule.SQLgetMany(
      m,
      req({ order: "name.asc" }),
      false,
      false,
    );
    assert.ok(q.order.length > 0);
    assert.ok(!q.order.includes("2 ASC"));
  });
});

describe("SQLgetMany - input limits and filters", () => {
  const todo = getModel("todo")!;

  it("caps pageSize at maxPageSize", () => {
    const q = listModule.SQLgetMany(
      todo,
      req({ pageSize: "10000000" }),
      false,
      false,
    );
    assert.equal(q.limit, config.maxPageSize);
  });
  it("falls back to the default for a non-numeric pageSize", () => {
    const q = listModule.SQLgetMany(
      todo,
      req({ pageSize: "abc" }),
      false,
      false,
    );
    assert.equal(q.limit, config.pageSize);
    assert.ok(!sqls.sqlQuery(q).includes("NaN"));
  });
  it("ignores a negative page", () => {
    const q = listModule.SQLgetMany(todo, req({ page: "-3" }), false, false);
    assert.equal(q.offset, 0);
  });
  it("escapes wildcards in search", () => {
    const q = listModule.SQLgetMany(
      todo,
      req({ search: "100%_off" }),
      false,
      false,
    );
    assert.ok(q.params.includes("%100\\%\\_off%"));
  });
  // - the last 4 params: the object (comments), the object and the user
  //   (favorites), the object (tags)
  it("escapes wildcards in ct / sw / fw filters", () => {
    // - (the last parameter is the object, for the count of comments)
    const ct = listModule.SQLgetMany(
      todo,
      req({ title: "ct.50%" }),
      false,
      false,
    );
    assert.deepEqual(ct.params.slice(0, -4), ["%50\\%%"]);
    const sw = listModule.SQLgetMany(
      todo,
      req({ title: "sw.a_b" }),
      false,
      false,
    );
    assert.deepEqual(sw.params.slice(0, -4), ["a\\_b%"]);
    const fw = listModule.SQLgetMany(
      todo,
      req({ title: "fw.a_b" }),
      false,
      false,
    );
    assert.deepEqual(fw.params.slice(0, -4), ["%a\\_b"]);
  });
  it("keeps dots in filter values", () => {
    const q = listModule.SQLgetMany(
      todo,
      req({ title: "ct.v1.2.3" }),
      false,
      false,
    );
    assert.deepEqual(q.params.slice(0, -4), ["%v1.2.3%"]);
  });
  it("supports the nct (does not contain) filter", () => {
    const q = listModule.SQLgetMany(
      todo,
      req({ title: "nct.draft" }),
      false,
      false,
    );
    assert.deepEqual(q.params.slice(0, -4), ["%draft%"]);
    assert.ok(q.where.some((w) => w.includes("NOT") && w.includes("ILIKE")));
  });
});

describe("filters on the rows of a collection", () => {
  const artist = getModel("artist")!;

  it("are the records w/ at least one matching row", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      artist,
      { "music_album.title": "ct.blue", "music_album.length": "nn" },
      p,
    );
    const subs = ws.filter((w) => w.startsWith("EXISTS"));
    assert.equal(subs.length, 2);
    assert.match(
      subs[0],
      /^EXISTS \(SELECT 1 FROM "[^"]+"\."music_album" AS cf1 WHERE cf1\."artist_id"=t1\.id AND cf1\."title" ILIKE \$1/,
    );
    assert.match(
      subs[1],
      /AS cf2 WHERE cf2\."artist_id"=t1\.id AND +NOT cf2\."length" IS NULL/,
    );
    assert.deepEqual(p, ["%blue%"]);
  });

  it("only see the rows the viewer can see", () => {
    const p: unknown[] = [];
    const w = listModule.sqlCollecFilter(
      artist,
      "music_album.title",
      "eq.Blue",
      p,
      { id: 7, role: "viewer" },
    );
    assert.match(w!, /cf1\.visibility/);
    assert.ok(p.includes(7));
  });

  it("ignore unknown collections and fields", () => {
    const before = listModule.sqlFilters(artist, {}, []).length;
    for (const q of [
      { "nope.title": "eq.a" },
      { "music_album.nope": "eq.a" },
      { "music_album.title": "bad.a" },
    ]) {
      assert.equal(listModule.sqlFilters(artist, q, []).length, before);
    }
  });
});

describe("filters on the record a lov field points to", () => {
  const album = getModel("album")!;

  it("are the records whose one matches", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(album, { "artist.name": "ct.davis" }, p);
    const subs = ws.filter((w) => w.startsWith("EXISTS"));
    assert.equal(subs.length, 1);
    assert.match(
      subs[0],
      /^EXISTS \(SELECT 1 FROM "[^"]+"\."music_artist" AS lf1 WHERE lf1\."id"=t1\."artist_id" AND lf1\."name" ILIKE \$1/,
    );
    assert.deepEqual(p, ["%davis%"]);
  });

  it("only see the records the viewer can see", () => {
    const p: unknown[] = [];
    const w = listModule.sqlLovFilter(album, "artist.name", "eq.Miles", p, {
      id: 7,
      role: "viewer",
    });
    assert.match(w!, /lf1\.visibility/);
    assert.ok(p.includes(7));
  });

  it("ignore unknown fields, and fields which are not lov", () => {
    const before = listModule.sqlFilters(album, {}, []).length;
    for (const q of [
      { "artist.nope": "eq.a" },
      { "title.name": "eq.a" },
      { "artist.name": "bad.a" },
    ]) {
      assert.equal(listModule.sqlFilters(album, q, []).length, before);
    }
  });
});

describe("filter by ids", () => {
  it("in.1,4,11 on the primary key (ex: records of a handpick)", async () => {
    const { normalizeModel } = await import("../src/model-validate.ts");
    const mm = (await import("../src/model-manager.ts")).default;
    const m2 = mm.prepModel(
      normalizeModel({
        id: "book",
        name: "book",
        namePlural: "books",
        fields: [{ id: "title", type: "text", label: "Title" }],
      } as never),
    )!;
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(m2, { id: "in.1,4,x,11" }, p);
    assert.ok(
      ws.some((w) => /t1\."id"\s*IN\s*\(\$\d+,\$\d+,\$\d+\)/i.test(w)),
      ws.join(" | "),
    );
    assert.deepEqual(p.slice(-3), ["1", "4", "11"]);
    // - no valid id: no filter (and no SQL error)
    const n = listModule.sqlFilters(m2, {}, []).length;
    assert.equal(listModule.sqlFilters(m2, { id: "in.x" }, []).length, n);
  });
});

describe("filter between (bw)", () => {
  it("from included, to excluded, on numbers and dates", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      m,
      { integer: "bw.10,20", date: "bw.2020-01-01,2021-01-01" },
      p,
    );
    assert.ok(ws.some((w) => /"f_integer">=\$1 AND .+"f_integer"<\$2/.test(w)));
    assert.deepEqual(p, ["10", "20", "2020-01-01", "2021-01-01"]);
  });
  it("ignores it on text and w/o two values", () => {
    const base = listModule.sqlFilters(m, {}, []).length;
    const p: unknown[] = [];
    assert.equal(
      listModule.sqlFilters(m, { name: "bw.a,b", integer: "bw.10" }, p).length,
      base,
    );
    assert.deepEqual(p, []);
  });
});

describe("filter between (bt)", () => {
  it("from and to included, on numbers and dates", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      m,
      { integer: "bt.10,20", date: "bt.2020-01-01,2020-12-31" },
      p,
    );
    assert.ok(
      ws.some((w) => /"f_integer">=\$1 AND .+"f_integer"<=\$2/.test(w)),
    );
    assert.deepEqual(p, ["10", "20", "2020-01-01", "2020-12-31"]);
  });
  it("ignores it on text and w/o two values", () => {
    const base = listModule.sqlFilters(m, {}, []).length;
    const p: unknown[] = [];
    assert.equal(
      listModule.sqlFilters(m, { name: "bt.a,b", integer: "bt.10" }, p).length,
      base,
    );
    assert.deepEqual(p, []);
  });
});

describe("sqlFilters _any (OR of groups of filters)", () => {
  const todo = getModel("todo")!;
  const base = listModule.sqlFilters(todo, {}, []).length;

  it("ORs the groups, ANDs the filters of each group", () => {
    const p: unknown[] = [];
    const ws = listModule.sqlFilters(
      todo,
      {
        _any: JSON.stringify([
          { category: "in.1", complete: "0" },
          { priority: "in.2" },
        ]),
      },
      p,
    );
    assert.equal(ws.length, base + 1);
    const w = ws[ws.length - 1];
    assert.match(w, /^\(\(.+ AND .+\) OR \(.+\)\)$/);
    assert.deepEqual(p, ["1", "2"]);
  });

  it("ignores the sort and paging of the groups, and empty lists", () => {
    const ws = listModule.sqlFilters(
      todo,
      { _any: JSON.stringify([{ order: "title.asc", page: "2" }]) },
      [],
    );
    assert.equal(ws[ws.length - 1], "(true)");
    assert.equal(listModule.sqlFilters(todo, { _any: "[]" }, []).length, base);
  });

  it("refuses what is not a list of objects", () => {
    assert.throws(() => listModule.sqlFilters(todo, { _any: "x" }, []), /JSON/);
    assert.throws(
      () => listModule.sqlFilters(todo, { _any: '["a"]' }, []),
      /list of objects/,
    );
  });
});
