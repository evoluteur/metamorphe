import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  readLibrary,
  templateInfo,
  installOrder,
  sqlInsertRow,
  sqlValue,
  type Template,
} from "../src/templates.ts";
import { normalizeModel, validateModel } from "../src/model-validate.ts";
import config from "../src/config.ts";
import type { Field, Model } from "../src/types.ts";

const S = `"${config.schema}"`;

const model = (id: string, fields: Partial<Field>[], extra = {}): Model =>
  ({
    id,
    name: id,
    namePlural: id + "s",
    table: id,
    fields: fields.map((f) => ({ label: f.id, type: "text", ...f })),
    ...extra,
  }) as Model;

const bp = (id: string, models: Model[], requires: string[] = []) =>
  ({ id, name: id, description: "", models, requires }) as Template;

describe("template library", () => {
  const library = readLibrary();

  it("has the app templates", () => {
    const ids = library.map((b) => b.id);
    ["tasks", "contacts", "music", "dreams", "gym"].forEach((id) =>
      assert.ok(ids.includes(id), id),
    );
  });

  it("has valid models", () => {
    const all = library.flatMap((b) => b.models.map((m) => normalizeModel(m)));
    all.forEach((m) => {
      const others = Object.fromEntries(
        all.filter((o) => o.id !== m.id).map((o) => [o.id, o]),
      );
      assert.deepEqual(validateModel(m, others).invalids, [], m.id);
    });
  });

  it("lists models and sample rows", () => {
    const info = templateInfo(library.find((b) => b.id === "dreams")!);
    assert.deepEqual(
      info.models.map((m) => m.id),
      ["dream", "dream_interpretation"],
    );
    assert.ok(info.sampleRows > 0);
    assert.equal(info.installed, false);
  });
});

describe("installOrder", () => {
  const a = bp("a", [model("ma", [{ id: "t" }])]);
  const b = bp(
    "b",
    [model("mb", [{ id: "x", type: "lov", object: "ma" }])],
    ["ma"],
  );

  it("installs the required templates first", () => {
    assert.deepEqual(
      installOrder(["b"], [a, b]).map((x) => x.id),
      ["a", "b"],
    );
    assert.deepEqual(
      installOrder(["b", "a"], [a, b]).map((x) => x.id),
      ["a", "b"],
    );
  });

  it("fails for unknown templates or objects", () => {
    assert.throws(() => installOrder(["zz"], [a]), /not found/);
    assert.throws(() => installOrder(["b"], [b]), /needs the object "ma"/);
  });
});

describe("sample rows", () => {
  const m = model("dream", [
    { id: "title" },
    { id: "mood", type: "lov" },
    { id: "symbols", type: "text", isArray: true } as Partial<Field>,
    { id: "meta", type: "json" },
    { id: "calc", type: "formula" },
  ]);

  it("formats the values", () => {
    assert.equal(sqlValue(m.fields[3], { a: 1 }), '{"a":1}');
    assert.deepEqual(sqlValue(m.fields[2], ["x"]), ["x"]);
    assert.equal(sqlValue(m.fields[2], "x"), null);
    assert.equal(sqlValue(m.fields[0], undefined), null);
  });

  it("inserts w/ the position as id", () => {
    const { sql, values } = sqlInsertRow(
      m,
      { title: "Fly", mood: 2, symbols: ["sky"], calc: 1, other: 3 },
      4,
      { visibility: "public" },
    );
    assert.equal(
      sql,
      `INSERT INTO ${S}."dream" ("id", "title", "mood", "symbols", "visibility") VALUES ($1, $2, $3, $4, $5)`,
    );
    assert.deepEqual(values, [5, "Fly", 2, ["sky"], "public"]);
  });

  it("keeps the id of a row", () => {
    assert.equal(sqlInsertRow(m, { id: 9, title: "x" }, 0).values[0], 9);
  });
});

describe("modelsOrder", () => {
  it("creates the objects that lists point to first", async () => {
    const { modelsOrder } = await import("../src/templates.ts");
    const child = model("interp", [
      { id: "dream", type: "lov", object: "dream" },
    ]);
    const parent = model("dream", [{ id: "t" }], {
      collections: [{ id: "interps", object: "interp", column: "dream" }],
    });
    assert.deepEqual(
      modelsOrder([child, parent]).map((m) => m.id),
      ["dream", "interp"],
    );
  });
});

describe("copyTemplate", async () => {
  const { copyTemplate, appKey } = await import("../src/templates.ts");
  const library = readLibrary();
  const dreams = library.find((b) => b.id === "dreams")!;
  const tasks = library.find((b) => b.id === "tasks")!;

  it("makes a key from the name", () => {
    assert.equal(appKey("Rêves de Nuit!"), "reves_de_nuit");
    assert.equal(appKey("2026 tasks"), "app_2026_tasks");
    assert.throws(() => copyTemplate(tasks, { name: "!!" }), /Invalid/);
  });

  it("copies an app w/ new tables", () => {
    const c = copyTemplate(dreams, { name: "Night dreams" });
    assert.deepEqual(
      c.models.map((m) => [m.id, m.table, m.world]),
      [
        ["night_dreams_dream", "night_dreams_dream", "Night dreams"],
        [
          "night_dreams_dream_interpretation",
          "night_dreams_dream_interpretation",
          "Night dreams",
        ],
      ],
    );
    const [dream, interp] = c.models;
    assert.equal(
      interp.fields.find((f) => f.id === "dream")!.object,
      "night_dreams_dream",
    );
    assert.equal(
      interp.fields.find((f) => f.id === "dream")!.lovTable,
      "night_dreams_dream",
    );
    assert.equal(
      dream.fields.find((f) => f.id === "mood")!.lovTable,
      "night_dreams_dream_mood",
    );
    assert.equal(
      dream.collections![0].object,
      "night_dreams_dream_interpretation",
    );
    assert.ok(c.data!.night_dreams_dream.length > 0);
    // - valid models (w/ each other)
    const all = c.models.map((m) => normalizeModel(m));
    all.forEach((m) => {
      const others = Object.fromEntries(
        all.filter((o) => o.id !== m.id).map((o) => [o.id, o]),
      );
      assert.deepEqual(validateModel(m, others).invalids, [], m.id);
    });
  });

  it("renames a parent that is an object of the app", () => {
    const films = {
      id: "films",
      name: "Films",
      models: [
        model("actor", [{ id: "name" }], { parent: "movie" }),
        model("movie", [
          { id: "title" },
          { id: "actors", type: "lov", object: "actor", isArray: true },
        ]),
      ],
    } as unknown as Parameters<typeof copyTemplate>[0];
    const c = copyTemplate(films, { name: "My films" });
    assert.equal(c.models[0].parent, "my_films_movie");
  });

  it("copies an app on the same tables (shared data)", () => {
    const c = copyTemplate(dreams, { name: "Night dreams", newTables: false });
    assert.deepEqual(
      c.models.map((m) => m.table),
      dreams.models.map((m) => m.table),
    );
    assert.equal(
      c.models[0].fields.find((f) => f.id === "mood")!.lovTable,
      dreams.models[0].fields.find((f) => f.id === "mood")!.lovTable,
    );
    assert.deepEqual(c.data, {});
  });

  it("names a single object after the app", () => {
    const c = copyTemplate(tasks, { name: "Work tasks" });
    assert.equal(c.models[0].id, "work_tasks");
    assert.equal(c.models[0].title, "Work tasks");
  });

  it("renames the link model of the actions (ex: Add to playlist)", () => {
    const music = library.find((b) => b.id === "music")!;
    const c = copyTemplate(music, { name: "Jazz" });
    const track = c.models.find((m) => m.id === "jazz_track")!;
    assert.equal(track.actions?.[0].object, "jazz_playlist_track");
    assert.equal(track.actions?.[0].target, "playlist");
  });
});

describe("GitHub repos (data fetched)", async () => {
  const { githubRows, withFetchedData } =
    await import("../src/template-fetch.ts");
  const github = readLibrary().find((b) => b.id === "github")!;

  it("is a template w/ a user name to ask", () => {
    assert.equal(github.fetch, "github-repos");
    assert.deepEqual(
      github.params!.map((p) => p.id),
      ["user"],
    );
  });

  it("maps the repos to rows, languages to a list of values", () => {
    const { rows, languages } = githubRows([
      {
        name: "a",
        language: "Go",
        stargazers_count: 5,
        pushed_at: "2026-11-01T10:00:00Z",
        topics: ["cli"],
      },
      { name: "b", language: "TypeScript", fork: true },
      { name: "c", language: "TypeScript", description: "C" },
      { name: "d" },
    ]);
    assert.deepEqual(languages, [
      { id: 1, text: "TypeScript" },
      { id: 2, text: "Go" },
    ]);
    assert.equal(rows[0].language, 2);
    assert.equal(rows[0].stars, 5);
    assert.equal(rows[0].pushed, "2026-11-01");
    assert.deepEqual(rows[0].topics, ["cli"]);
    assert.equal(rows[1].fork, true);
    assert.equal(rows[3].language, null);
  });

  it("keeps the ids of the languages already there", () => {
    const { languages, rows } = githubRows(
      [
        { name: "a", language: "Rust" },
        { name: "b", language: "Go" },
      ],
      [{ id: 1, text: "Go" }],
    );
    assert.deepEqual(languages, [
      { id: 1, text: "Go" },
      { id: 2, text: "Rust" },
    ]);
    assert.equal(rows[0].language, 2);
    assert.equal(rows[1].language, 1);
  });

  it("needs a valid user name", async () => {
    await assert.rejects(withFetchedData(github, {}), /required/);
    await assert.rejects(
      withFetchedData(github, { user: "bad name!" }),
      /Invalid GitHub user/,
    );
  });
});

describe("npm packages (template fetch)", async () => {
  const { npmRows } = await import("../src/template-fetch.ts");
  const days = Array.from({ length: 40 }, (_, i) => ({
    day: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
    downloads: i + 1,
  }));

  it("sums the downloads of the last day, week, month and year", () => {
    const [r] = npmRows(
      [
        {
          package: {
            name: "pkg",
            version: "1.2.3",
            date: "2026-01-02T10:00:00Z",
            links: { repository: "git+https://github.com/a/pkg.git" },
          },
        },
      ],
      { pkg: days },
    );
    assert.equal(r.downloads_day, 40);
    assert.equal(r.downloads_week, 34 + 35 + 36 + 37 + 38 + 39 + 40);
    assert.equal(r.downloads_month, (11 + 40) * 15);
    assert.equal(r.downloads_year, (40 * 41) / 2);
    assert.equal(r.published, "2026-01-02");
    assert.equal(r.repository, "https://github.com/a/pkg");
    assert.equal(r.npm, "https://www.npmjs.com/package/pkg");
  });

  it("uses the downloads of the search when the API has none", () => {
    const [r] = npmRows([
      { package: { name: "p" }, downloads: { weekly: 5, monthly: 20 } },
    ]);
    assert.equal(r.downloads_week, 5);
    assert.equal(r.downloads_month, 20);
    assert.equal(r.downloads_day, null);
    assert.equal(r.downloads_year, null);
  });
});
