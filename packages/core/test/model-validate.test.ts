import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeModel,
  validateModel,
  stripComputed,
} from "../src/model-validate.ts";
import { testModels } from "./fixtures/models/index.ts";
import type { Field, Model } from "../src/types.ts";

const base = (): Model =>
  ({
    id: "book",
    name: "book",
    namePlural: "books",
    fields: [
      { id: "title", type: "text", label: "Title", inMany: true },
      { id: "pages", type: "integer", label: "Pages" },
    ],
  }) as Model;

const conditions = (m: Model, others = {}) =>
  validateModel(normalizeModel(m), others).invalids.map((i) => i.id);

describe("normalizeModel", () => {
  it("fills in table, pKey and columns", () => {
    const m = normalizeModel(base());
    assert.equal(m.table, "book");
    assert.equal(m.pKey, "id");
    assert.deepEqual(
      m.fields.map((f) => f.column),
      ["title", "pages"],
    );
  });

  it("removes computed props and does not change its input", () => {
    const input = {
      ...base(),
      _version: 3,
      fieldsH: {},
      schemaTable: "x",
    } as unknown as Model;
    const m = normalizeModel(input) as unknown as Record<string, unknown>;
    assert.equal(m._version, undefined);
    assert.equal(m.fieldsH, undefined);
    assert.equal(m.schemaTable, undefined);
    assert.equal((input as unknown as Record<string, unknown>)._version, 3);
  });

  it("stripComputed removes field t2", () => {
    const m = stripComputed({
      ...base(),
      fields: [{ id: "a", t2: "t_0" }],
    } as unknown as Record<string, unknown>);
    assert.equal(m.fields[0].t2, undefined);
  });
});

describe("validateModel", () => {
  it("accepts a valid model", () => {
    assert.deepEqual(conditions(base()), []);
  });

  it("accepts the test models", () => {
    Object.values(testModels).forEach((m) =>
      assert.deepEqual(conditions(m, testModels), [], m.id),
    );
  });

  it("refuses SQL in names", () => {
    const m = base();
    m.table = 'book"; DROP TABLE x; --';
    m.fields[0].column = "title; --";
    m.fields[1].lovTable = "a b";
    const ids = conditions(m);
    assert.ok(ids.includes("table"));
    assert.ok(ids.includes("fields[0] (title).column"));
    assert.ok(ids.includes("fields[1] (pages).lovTable"));
  });

  it("refuses duplicate field ids and unknown types", () => {
    const m = base();
    m.fields.push({ id: "title", type: "nope" as "text", label: "x" });
    const ids = conditions(m);
    assert.ok(ids.includes("fields[2].id"));
    assert.ok(ids.includes("fields[2] (title).type"));
  });

  it("refuses a column w/ the primary key", () => {
    const m = base();
    m.fields[1].column = "id";
    assert.ok(conditions(m).includes("fields[1] (pages).column"));
  });

  it("checks lists of values", () => {
    const m = base();
    m.fields.push({
      id: "genre",
      type: "lov",
      label: "Genre",
      list: [{ id: "x", text: 1 }],
    } as unknown as Model["fields"][0]);
    const ids = conditions(m);
    assert.ok(ids.includes("fields[2] (genre).list[0].id"));
    assert.ok(ids.includes("fields[2] (genre).list[0].text"));
  });

  it("checks the JSON Schema of json fields", () => {
    const m = base();
    m.fields.push(
      ...([
        {
          id: "specs",
          type: "json",
          label: "Specs",
          schema: { type: "object", properties: { color: { type: "string" } } },
        },
        { id: "bad", type: "json", label: "Bad", schema: "x" },
        { id: "notjson", type: "text", label: "Not json", schema: {} },
      ] as unknown as Model["fields"]),
    );
    const ids = conditions(m);
    assert.ok(!ids.includes("fields[2] (specs).schema"));
    assert.ok(ids.includes("fields[3] (bad).schema"));
    assert.ok(ids.includes("fields[4] (notjson).schema"));
  });

  it("checks references to other models", () => {
    const m = base();
    m.fields.push({
      id: "author",
      type: "lov",
      label: "Author",
      object: "author",
    });
    m.collections = [{ id: "reviews", object: "review" }];
    assert.deepEqual(conditions(m), [
      "fields[2] (author).object",
      "collections[0].object",
    ]);
    assert.deepEqual(conditions(m, { author: base(), review: base() }), []);
  });

  it("checks collections orderBy", () => {
    const m = base();
    m.collections = [{ id: "a", table: "t", orderBy: "position, t1.id desc" }];
    assert.deepEqual(conditions(m), []);
    m.collections[0].orderBy = "1; DROP TABLE x";
    assert.ok(conditions(m).includes("collections[0].orderBy"));
  });

  it("checks titleField and requires names", () => {
    const m = base();
    m.titleField = "nope";
    m.name = "";
    const ids = conditions(m);
    assert.ok(ids.includes("titleField"));
    assert.ok(ids.includes("name"));
  });

  it("checks the widget of the fields (slider: number w/ min and max)", () => {
    const m = base();
    const pages = m.fields[1] as Field;
    Object.assign(pages, { widget: "slider", min: 0, max: 10 });
    assert.deepEqual(conditions(m), []);
    Object.assign(pages, { max: 0 });
    assert.deepEqual(conditions(m), ["fields[1] (pages).widget"]);
    Object.assign(pages, { max: 10, widget: "stars" });
    assert.deepEqual(conditions(m), ["fields[1] (pages).widget"]);
    const title = m.fields[0] as Field;
    Object.assign(pages, { widget: undefined });
    Object.assign(title, { widget: "slider", min: 0, max: 10 });
    assert.deepEqual(conditions(m), ["fields[0] (title).widget"]);
  });

  it("accepts tabs in the layout (w/o fields), not other types", () => {
    const m = base();
    m.layout = [
      { type: "tab", label: "Main" },
      { type: "panel", label: "P1", fields: ["title"] },
      { type: "tab", label: "More", fields: [] },
    ] as Model["layout"];
    assert.deepEqual(conditions(m), []);
    m.layout = [
      { type: "accordion", fields: ["title"] },
    ] as unknown as Model["layout"];
    assert.deepEqual(conditions(m), ["layout[0].type"]);
    m.layout = [{ type: "panel", label: "P1" }] as Model["layout"];
    assert.deepEqual(conditions(m), ["layout[0].fields"]);
  });

  it("checks the fields of the panels: ids or { id, width }", () => {
    const m = base();
    m.layout = [{ fields: ["title", { id: "pages", width: 6 }] }];
    assert.deepEqual(conditions(m), []);
    m.layout = [{ fields: [{ id: "pages", width: 13 }] }];
    assert.deepEqual(conditions(m), ["layout[0].fields[0].width"]);
    m.layout = [{ fields: [{ width: 6 }] }] as unknown as Model["layout"];
    assert.deepEqual(conditions(m), ["layout[0].fields[0]"]);
  });

  it("warns about unknown fields in the layout", () => {
    const m = base();
    m.layout = [{ id: "g1", fields: ["title", { id: "nope", width: 4 }] }];
    const r = validateModel(normalizeModel(m));
    assert.equal(r.invalids.length, 0);
    assert.equal(r.warnings.length, 1);
  });

  it("turns the groups and fields width of older models into the layout", () => {
    const m = base() as Model & { groups?: unknown };
    m.groups = [{ id: "g1", fields: ["title", "pages"] }];
    (m.fields[1] as Field & { width?: number }).width = 6;
    const n = normalizeModel(m) as Model & { groups?: unknown };
    assert.equal(n.groups, undefined);
    assert.deepEqual(n.layout, [
      { id: "g1", fields: ["title", { id: "pages", width: 6 }] },
    ]);
    assert.ok(n.fields.every((f) => !("width" in f)));
  });
});

describe("validateModel lov w/ many values", () => {
  it("accepts a list of values w/ many values (no object): its own table", () => {
    const m = base();
    m.fields.push({
      id: "genres",
      type: "lov",
      label: "Genres",
      isArray: true,
      list: [
        { id: 1, text: "Drama" },
        { id: 2, text: "Sci-Fi" },
      ],
    } as Field);
    assert.deepEqual(conditions(m), []);
    assert.equal(normalizeModel(m).fields[2].lovTable, "book_genres");
  });
});

describe("normalizeModel lovTable", () => {
  it("sets the lov table of lov fields", () => {
    const m = base();
    m.fields.push({ id: "genre", type: "lov", label: "Genre", list: [] });
    m.fields.push({
      id: "author",
      type: "lov",
      label: "Author",
      object: "author",
    });
    const n = normalizeModel(m, {
      author: { ...base(), id: "author", table: "people" },
    });
    assert.equal(n.fields[2].lovTable, "book_genre");
    assert.equal(n.fields[3].lovTable, "people");
  });
});

describe("validateModel actions (addTo)", () => {
  // - a link model: lists of books (shelf <-> book)
  const shelf = {
    id: "shelf",
    name: "shelf",
    namePlural: "shelves",
    fields: [{ id: "name", type: "text", label: "Name" }],
  } as Model;
  const shelfBook = {
    id: "shelf_book",
    name: "shelf book",
    namePlural: "shelf books",
    fields: [
      { id: "shelf", type: "lov", label: "Shelf", object: "shelf" },
      { id: "book", type: "lov", label: "Book", object: "book" },
      { id: "position", type: "integer", label: "#" },
    ],
  } as Model;
  const others = { shelf, shelf_book: shelfBook };
  const action = {
    id: "addToShelf",
    type: "addTo" as const,
    label: "Add to shelf",
    object: "shelf_book",
    field: "book",
    target: "shelf",
    order: "position",
  };

  it("accepts an addTo action on a link model", () => {
    const m = { ...base(), actions: [action] };
    assert.deepEqual(conditions(m, others), []);
  });

  it("refuses wrong models and fields", () => {
    const ids = (a: object) =>
      conditions(
        { ...base(), actions: [{ ...action, ...a }] } as Model,
        others,
      );
    assert.deepEqual(ids({ object: "nope" }), ["actions[0].object"]);
    assert.deepEqual(ids({ field: "shelf" }), ["actions[0].field"]);
    assert.deepEqual(ids({ target: "position" }), ["actions[0].target"]);
    assert.deepEqual(ids({ order: "nope" }), ["actions[0].order"]);
    assert.deepEqual(ids({ type: "other" }), ["actions[0].type"]);
  });

  it("from: the record's field (linking to the object of field) is added", () => {
    // - on a shelf book: its book added to another shelf
    // - (the link model itself: not in the other models)
    const { shelf_book: _self, ...noSelf } = others;
    const all = { ...noSelf, book: base() };
    const m = {
      ...shelfBook,
      actions: [{ ...action, from: "book" }],
    } as Model;
    assert.deepEqual(conditions(m, all), []);
    const ids = (a: object) =>
      conditions(
        { ...shelfBook, actions: [{ ...action, ...a }] } as Model,
        all,
      );
    // - not a field, or not linking to an object
    assert.deepEqual(ids({ from: "nope" }), ["actions[0].from"]);
    assert.deepEqual(ids({ from: "position" }), ["actions[0].from"]);
    // - linking to another object than the one of "field"
    assert.deepEqual(ids({ from: "shelf" }), ["actions[0].field"]);
  });
});

describe("validateModel: parent", () => {
  const library = {
    ...base(),
    id: "library",
    name: "library",
    namePlural: "libraries",
    fields: [
      { id: "name", type: "text", label: "Name" },
      {
        id: "books",
        type: "lov",
        label: "Books",
        object: "book",
        isArray: true,
      },
    ],
  } as Model;
  const shelf = {
    ...base(),
    id: "shelf",
    name: "shelf",
    namePlural: "shelves",
    fields: [{ id: "name", type: "text", label: "Name" }],
  } as Model;
  const withParent = (parent: string, fields: Field[] = []) =>
    ({ ...base(), parent, fields: [...base().fields, ...fields] }) as Model;

  it("accepts its lov field to another object", () => {
    const m = withParent("shelf", [
      { id: "shelf", type: "lov", label: "Shelf", object: "shelf" } as Field,
    ]);
    assert.deepEqual(conditions(m, { shelf }), []);
  });

  it("accepts an object that links to it", () => {
    assert.deepEqual(conditions(withParent("library"), { library }), []);
  });

  it("accepts an object linked to it through a third object", () => {
    // - "loan": a lov field to "shelf" and one to "book" (the model tested)
    const loan = {
      ...base(),
      id: "loan",
      name: "loan",
      namePlural: "loans",
      fields: [
        { id: "shelf", type: "lov", label: "Shelf", object: "shelf" },
        { id: "book", type: "lov", label: "Book", object: "book" },
      ],
    } as Model;
    assert.deepEqual(conditions(withParent("shelf"), { shelf, loan }), []);
  });

  it("refuses an object that doesn't link to it, or no object", () => {
    assert.deepEqual(conditions(withParent("shelf"), { shelf }), ["parent"]);
    assert.deepEqual(conditions(withParent("nowhere"), { library }), [
      "parent",
    ]);
    assert.deepEqual(conditions(withParent("book"), { library }), ["parent"]);
  });

  it("refuses a field that is not a lov to another object", () => {
    assert.deepEqual(conditions(withParent("title"), { library }), ["parent"]);
  });
});
