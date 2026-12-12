import { describe, it } from "node:test";
import assert from "node:assert/strict";
import config from "../../config.ts";
import "../../../core/test/fixtures/models/index.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { requiredRole } from "../../scripts/utils/auth.ts";
import {
  applyFieldPatch,
  applyPatch,
  fieldRecords,
  toFieldRecord,
  modelOfBody,
  newModel,
  queryRecords,
  splitFieldRecordId,
  toJsonRecord,
  toObjectRecord,
  userModels,
  type StoredModel,
} from "@metamorphe/core/meta-records";
import { todo } from "../../../core/test/fixtures/models/todo.ts";

// - Designer objects and fields: records made from the stored models.
// - No database: the functions work on lists of models.

const objectMeta = getModel("object")!;
const fieldMeta = getModel("field")!;
const stored = [
  { ...structuredClone(todo), _version: 3 },
  structuredClone(getModel("object")),
] as unknown as StoredModel[];

describe("designer records", () => {
  it("lists the user models only (not the Designer models)", () => {
    assert.deepEqual(
      userModels(stored).map((m) => m.id),
      ["todo"],
    );
  });

  it("makes an object record from a model", () => {
    const r = toObjectRecord(stored[0], objectMeta, stored);
    assert.equal(r.id, "todo");
    assert.equal(r.label, todo.label || todo.title);
    assert.equal(r.nbFields, todo.fields.length);
    assert.equal(r.version, 3);
    assert.equal(r.json, "/designer/todo");
    // - lov fields have their "_txt" column, like the tables
    assert.ok("defaultViewMany_txt" in r);
  });

  it("makes field records w/ ids {model}.{field}", () => {
    const rs = fieldRecords(stored[0], fieldMeta, stored);
    assert.equal(rs.length, todo.fields.length);
    assert.equal(rs[0].id, "todo." + todo.fields[0].id);
    assert.equal(rs[0].fid, todo.fields[0].id);
    assert.equal(rs[0].model, "todo");
    assert.equal(rs[0].model_txt, todo.label || todo.title);
    assert.equal(rs[0].type_txt, todo.fields[0].type);
    assert.equal(rs[0].position, 1);
  });

  it("splits field record ids", () => {
    assert.deepEqual(splitFieldRecordId("todo.title"), ["todo", "title"]);
    assert.equal(splitFieldRecordId("todo"), null);
    assert.equal(splitFieldRecordId(".x"), null);
  });
});

describe("designer json records", () => {
  it("makes a record w/ the whole model in one JSON field", () => {
    const r = toJsonRecord(stored[0], objectMeta, stored);
    assert.equal(r.id, "todo");
    assert.equal(r.nbFields, todo.fields.length);
    assert.equal(r.version, 3);
    const m = r.model as Record<string, unknown>;
    assert.equal(m.id, "todo");
    // - no internal properties in the JSON
    assert.ok(!("_version" in m));
  });

  it("reads the model of a payload (JSON text or object)", () => {
    assert.equal(modelOfBody({ model: '{"id":"x","fields":[]}' }).id, "x");
    assert.equal(modelOfBody({ model: { id: "y", fields: [] } }).id, "y");
  });

  it("refuses a payload that is not a JSON object", () => {
    assert.throws(() => modelOfBody({ model: "{oops" }), /not valid/);
    assert.throws(() => modelOfBody({ model: "[1]" }), /JSON object/);
    assert.throws(() => modelOfBody({}), /JSON object/);
  });
});

describe("designer changes", () => {
  it("writes the values, removes empty ones and defaults", () => {
    const f: Record<string, unknown> = {
      id: "x",
      label: "X",
      required: true,
      help: "h",
    };
    applyPatch(
      f,
      { label: "Y", required: false, help: "", maxLength: "20", other: "no" },
      ["label", "required", "help", "maxLength"],
    );
    assert.deepEqual(f, { id: "x", label: "Y", maxLength: 20 });
  });

  it("reads and writes the width of a field in the layout of the model", () => {
    const m = {
      id: "book",
      fields: [
        { id: "title", type: "text" },
        { id: "pages", type: "integer" },
      ],
      layout: [{ type: "panel", fields: ["title", { id: "pages", width: 4 }] }],
    } as unknown as StoredModel;
    const rec = toFieldRecord(m, m.fields[1], 1, fieldMeta, [m]);
    assert.equal(rec.width, 4);
    applyFieldPatch(m, m.fields[0], { label: "Title", width: "6" });
    assert.deepEqual(m.fields[0], {
      id: "title",
      type: "text",
      label: "Title",
    });
    assert.deepEqual(m.layout![0].fields, [
      { id: "title", width: 6 },
      { id: "pages", width: 4 },
    ]);
  });

  it('keeps "active: false"', () => {
    const m: Record<string, unknown> = { id: "x", active: true };
    applyPatch(m, { active: false }, ["active"]);
    assert.equal(m.active, false);
  });

  it("creates a model w/ a first field", () => {
    const m = newModel({
      id: "book",
      label: "Books",
      name: "book",
      namePlural: "books",
    });
    assert.equal(m.id, "book");
    assert.equal(m.label, "Books");
    assert.equal(m.titleField, "name");
    assert.equal(m.fields.length, 1);
    assert.equal(m.fields[0].id, "name");
  });
});

describe("designer queries", () => {
  const rows = [
    { id: "a", label: "Wines", world: "organizer", nbFields: 12 },
    { id: "b", label: "Albums", world: "music", nbFields: 5 },
    { id: "c", label: "Contacts", world: "organizer", nbFields: 20 },
  ];

  it("filters, searches, sorts and pages like the list end-point", () => {
    const ids = (q: Record<string, string>) =>
      queryRecords(rows, objectMeta, q).rows.map((r) => r.id);
    assert.deepEqual(ids({ world: "eq.organizer", order: "label" }), [
      "c",
      "a",
    ]);
    assert.deepEqual(ids({ search: "alb" }), ["b"]);
    assert.deepEqual(ids({ order: "nbFields.desc" }), ["c", "a", "b"]);
    assert.deepEqual(ids({ order: "label", pageSize: "2", page: "1" }), ["a"]);
  });

  it("gives the number of matching records, and of all w/ filters", () => {
    const r = queryRecords(rows, objectMeta, {
      world: "eq.organizer",
      pageSize: "1",
    });
    assert.equal(r.rows.length, 1);
    assert.equal(r.total, 2);
    assert.equal(r.totalAll, 3);
    assert.equal(queryRecords(rows, objectMeta, {}).totalAll, undefined);
    assert.equal(queryRecords(rows, objectMeta, { page: "9" }).total, 3);
  });
});

describe("designer access", () => {
  const p = config.apiPath;
  it("needs the designer role to change objects and fields", () => {
    assert.equal(requiredRole("GET", p + "object"), "viewer");
    assert.equal(requiredRole("PATCH", p + "object/todo"), "designer");
    assert.equal(requiredRole("POST", p + "field"), "designer");
    assert.equal(requiredRole("DELETE", p + "field/todo.title"), "designer");
    assert.equal(requiredRole("POST", p + "todo"), "editor");
  });
});
