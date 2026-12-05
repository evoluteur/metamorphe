// - lov w/ many values (isArray + object): records of another object, stored
// - as a list of ids (ex: the actors of a movie)
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { testModels } from "./fixtures/models/index.ts";
import { getModel, setModels } from "../src/model-manager.ts";
import sqls from "../src/sql-select.ts";
import { sqlArrayFilter } from "../src/list.ts";
import listModule from "../src/list.ts";
import { SQLCollecOne } from "../src/records.ts";
import { validateModel, normalizeModel } from "../src/model-validate.ts";
import type { Field, Model } from "../src/types.ts";

const actor = {
  id: "actor",
  name: "actor",
  namePlural: "actors",
  table: "movie_actor",
  titleField: "name",
  fields: [
    { id: "name", type: "text", label: "Name", column: "name", inMany: true },
  ],
  collections: [
    { id: "movies", title: "Movies", object: "film", column: "actor_ids" },
  ],
} as unknown as Model;
const film = {
  id: "film",
  name: "film",
  namePlural: "films",
  table: "film",
  titleField: "title",
  fields: [
    {
      id: "title",
      type: "text",
      label: "Title",
      column: "title",
      inMany: true,
    },
    {
      id: "actors",
      type: "lov",
      label: "Actors",
      column: "actor_ids",
      object: "actor",
      lovTable: "movie_actor",
      lovColumn: "name",
      isArray: true,
      inMany: true,
    },
  ],
} as unknown as Model;

describe("lov w/ many values (isArray + object)", () => {
  before(() => setModels({ ...testModels, actor, film }));
  after(() => setModels(testModels));

  it("selects the ids and the names in their order (no join)", () => {
    const f = getModel("film")!.fieldsH!.actors as Field;
    const sel = sqls.select([f], null, true);
    assert.match(
      sel,
      /array_agg\(lx\."name" ORDER BY array_position\(t1\."actor_ids", lx\.id\)\)/,
    );
    assert.match(
      sel,
      /WHERE lx\.id = ANY\(t1\."actor_ids"\)\) AS "actors_txt"/,
    );
    assert.match(sel, /t1\."actor_ids" AS "actors"/);
    assert.equal(sqls.sqlFromLOVs([f], '"s"'), "");
  });

  it("saves a list of ids (or { id, name })", () => {
    const m = getModel("film")!;
    const ok = sqls.namedValues(
      m,
      { actors: [{ id: 3, name: "A" }, 5] },
      "insert",
    );
    assert.equal(ok.invalids, null);
    assert.ok(ok.values.includes('{"3","5"}'));
    const bad = sqls.namedValues(m, { actors: ["x"] }, "insert");
    assert.equal(bad.invalids?.[0].condition, "must be a list of ids");
  });

  it("filters: is any of (overlap), = (has the id)", () => {
    const f = getModel("film")!.fieldsH!.actors as Field;
    const p: unknown[] = [];
    assert.equal(
      sqlArrayFilter(f, "in", "3,5", p),
      't1."actor_ids" && $1::integer[]',
    );
    assert.deepEqual(p, [[3, 5]]);
    const p2: unknown[] = [];
    assert.equal(sqlArrayFilter(f, "eq", "3", p2), '$1 = ANY(t1."actor_ids")');
  });

  it("collections linked by the list of ids (the films of an actor)", () => {
    const c = getModel("actor")!.collecsH!.movies;
    assert.match(SQLCollecOne(c), /WHERE \$1 = ANY\(t1\."actor_ids"\)/);
    // - count in the list, and the filters on the collection
    const q = listModule.SQLgetMany(
      getModel("actor")!,
      { query: {} },
      false,
      true,
    );
    assert.match(q.select, /WHERE t1\.id = ANY\(c1\."actor_ids"\)/);
    const w = listModule.sqlCollecFilter(
      getModel("actor")!,
      "movies.title",
      "ct.x",
      [],
      undefined,
    );
    assert.match(w!, /WHERE t1\.id = ANY\(cf1\."actor_ids"\)/);
  });

  it("model check: an object, or its own list of values", () => {
    // - w/o object: the ids of the values of its list (its own table)
    const m = structuredClone(film) as unknown as Model;
    delete (m.fields[1] as Field).object;
    delete (m.fields[1] as Field).lovTable;
    const n = normalizeModel(m);
    assert.deepEqual(validateModel(n, {}).invalids, []);
    assert.equal(n.fields[1].lovTable, `${n.table}_actors`);
    assert.deepEqual(
      validateModel(normalizeModel(structuredClone(film)), { actor }).invalids,
      [],
    );
  });
});
