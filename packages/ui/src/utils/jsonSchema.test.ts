import {
  fieldChangeToProp,
  hasSchemaForm,
  isJsonObject,
  jsonObject,
  keyToLabel,
  parseJsonProps,
  propToFieldValue,
  schemaFields,
} from "./jsonSchema";
import type { Field, JsonSchema } from "types/model";

const schema: JsonSchema = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", title: "Full name" },
    dueDate: { type: "string", format: "date" },
    notes: { type: "string", maxLength: 1000 },
    age: { type: "integer", minimum: 0 },
    score: { type: ["number", "null"] },
    active: { type: "boolean" },
    size: { enum: [1, 2, 3] },
    tags: { type: "array", items: { type: "string" } },
    rows: { type: "array", items: { type: "object" } },
    address: {
      type: "object",
      properties: { city: { type: "string" } },
    },
    extra: { type: "object" },
  },
};

const byKey = () =>
  Object.fromEntries(
    schemaFields(schema, "specs").map((p) => [p.key, p.field]),
  );

describe("jsonSchema", () => {
  it("makes labels from keys", () => {
    expect(keyToLabel("dueDate")).toBe("Due date");
    expect(keyToLabel("due_date")).toBe("Due date");
  });

  it("maps the properties to fields", () => {
    const f = byKey();
    expect(f.name).toMatchObject({
      id: "specs-name",
      label: "Full name",
      type: "text",
      required: true,
    });
    expect(f.dueDate.type).toBe("date");
    expect(f.notes.type).toBe("textmultiline");
    expect(f.age).toMatchObject({ type: "integer", min: 0 });
    expect(f.score.type).toBe("decimal");
    expect(f.active.type).toBe("boolean");
    expect(f.size.type).toBe("lov");
    expect(f.size.list).toEqual([
      { id: 1, text: "1" },
      { id: 2, text: "2" },
      { id: 3, text: "3" },
    ]);
    expect(f.tags).toMatchObject({ type: "text", isArray: true });
    expect(f.rows.type).toBe("json");
    expect(f.rows.schema).toBeUndefined();
    expect(f.address.type).toBe("json");
    expect(f.address.schema?.properties?.city).toBeTruthy();
    expect(f.extra.schema).toBeUndefined();
  });

  it("knows which fields have a form", () => {
    const f = { id: "x", label: "X", type: "json" } as Field;
    expect(hasSchemaForm(f)).toBe(false);
    expect(hasSchemaForm({ ...f, schema })).toBe(true);
    expect(hasSchemaForm({ ...f, type: "text", schema } as Field)).toBe(false);
  });

  it("converts values between properties and fields", () => {
    const f = byKey();
    expect(jsonObject('{"a":1}')).toEqual({ a: 1 });
    expect(jsonObject("[1]")).toEqual({});
    expect(jsonObject("{ a: 1, }")).toEqual({ a: 1 });
    expect(isJsonObject("{ a: 1 }")).toBe(true);
    expect(isJsonObject("{ a: ")).toBe(false);
    expect(isJsonObject("[1]")).toBe(false);
    expect(isJsonObject("")).toBe(true);
    expect(propToFieldValue(f.size, 2)).toEqual({ id: 2, name: "2" });
    const t = (value: unknown, checked?: boolean) => ({
      target: { id: "x", value, checked },
    });
    expect(fieldChangeToProp(f.size, t("2"))).toBe(2);
    expect(fieldChangeToProp(f.size, t(""))).toBeUndefined();
    expect(fieldChangeToProp(f.age, t("42"))).toBe(42);
    expect(fieldChangeToProp(f.age, t(""))).toBeUndefined();
    expect(fieldChangeToProp(f.active, t(undefined, true))).toBe(true);
    expect(fieldChangeToProp(f.name, t(""))).toBeUndefined();
    expect(fieldChangeToProp(f.tags, t(["a", "b"]))).toEqual(["a", "b"]);
  });

  it("parses the properties edited as JSON text", () => {
    expect(
      parseJsonProps(
        { rows: '[{"a":1}]', address: { city: "Paris" }, extra: "{bad" },
        schema,
      ),
    ).toEqual({ rows: [{ a: 1 }], address: { city: "Paris" }, extra: "{bad" });
  });
});
