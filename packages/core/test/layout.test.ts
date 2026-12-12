import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  layoutFieldIds,
  layoutWidth,
  removeLayoutField,
  renameLayoutField,
  setLayoutWidth,
  upgradeLayout,
} from "../src/layout.ts";
import type { Model } from "../src/types.ts";

const model = (): Model =>
  ({
    id: "book",
    name: "book",
    namePlural: "books",
    fields: [
      { id: "title", type: "text", label: "Title" },
      { id: "pages", type: "integer", label: "Pages" },
      { id: "notes", type: "textmultiline", label: "Notes" },
    ],
    layout: [
      {
        type: "panel",
        label: "Book",
        fields: ["title", { id: "pages", width: 4 }],
      },
      { type: "tab", label: "More" },
      { type: "panel", label: "Notes", fields: ["notes"] },
    ],
  }) as Model;

describe("layout", () => {
  it("gives the ids and widths of the fields", () => {
    const m = model();
    assert.deepEqual(layoutFieldIds(m.layout![0]), ["title", "pages"]);
    assert.deepEqual(layoutFieldIds(m.layout![1]), []);
    assert.equal(layoutWidth(m, "title"), 12);
    assert.equal(layoutWidth(m, "pages"), 4);
    assert.equal(layoutWidth(m, "nope"), undefined);
  });

  it("changes the width of a field (12: its id)", () => {
    const m = model();
    setLayoutWidth(m, "title", 6);
    setLayoutWidth(m, "pages", null);
    assert.deepEqual(m.layout![0].fields, [{ id: "title", width: 6 }, "pages"]);
  });

  it("adds a field w/ a width to the last panel", () => {
    const m = model();
    m.fields.push({
      id: "year",
      type: "integer",
      label: "Year",
    } as Model["fields"][0]);
    setLayoutWidth(m, "year", 3);
    assert.deepEqual(m.layout![2].fields, ["notes", { id: "year", width: 3 }]);
  });

  it("renames and removes fields", () => {
    const m = model();
    renameLayoutField(m, "pages", "nbPages");
    assert.deepEqual(m.layout![0].fields, [
      "title",
      { id: "nbPages", width: 4 },
    ]);
    removeLayoutField(m, "nbPages");
    assert.deepEqual(m.layout![0].fields, ["title"]);
  });

  it("upgrades older models: groups and fields width", () => {
    const m = {
      id: "book",
      name: "book",
      fields: [
        { id: "title", width: 12 },
        { id: "pages", width: 50 },
      ],
      groups: [{ type: "panel", label: "Book", fields: ["title", "pages"] }],
    };
    assert.deepEqual(upgradeLayout(m), {
      id: "book",
      name: "book",
      fields: [{ id: "title" }, { id: "pages" }],
      layout: [
        {
          type: "panel",
          label: "Book",
          fields: ["title", { id: "pages", width: 6 }],
        },
      ],
    });
  });

  it("upgrades older models w/o groups: one panel w/ all the fields", () => {
    const m = upgradeLayout({
      id: "book",
      name: "book",
      fields: [{ id: "title" }, { id: "pages", width: 4 }],
    }) as unknown as Model;
    assert.deepEqual(m.layout, [
      {
        id: "g1",
        type: "panel",
        label: "Book",
        fields: ["title", { id: "pages", width: 4 }],
      },
    ]);
  });

  it("leaves models w/o widths and groups alone", () => {
    const m = { id: "book", fields: [{ id: "title", width: 12 }] };
    assert.deepEqual(upgradeLayout(m), {
      id: "book",
      fields: [{ id: "title" }],
    });
  });
});
