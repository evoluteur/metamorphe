/*
  Evolutility-UI-React :: utils/jsonSchema.ts

  Form generated from the JSON Schema of a field of type "json": each property
  of the schema becomes a field (like the fields of a model in the Edit view).
  Nested objects are nested forms, arrays of simple values are fields w/ many
  values, other arrays are edited as JSON.

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import JSON5 from "json5";
import { arrayTypes, fieldTypes as ft } from "utils/dico";
import type { Field, FieldChangeArg, FieldType, JsonSchema } from "types/model";

export interface SchemaProp {
  /** Property name (key in the JSON value) */
  key: string;
  /** Field to edit the property */
  field: Field;
  /** Width of the field (columns of a grid of 12) */
  width: number;
}

// - main type of a property (the first one that is not "null")
const mainType = (s: JsonSchema): string | undefined => {
  const t = Array.isArray(s.type) ? s.type.find((x) => x !== "null") : s.type;
  if (!t && s.properties) return "object";
  return t;
};

// - "dueDate" or "due_date" -> "Due date"
export const keyToLabel = (key: string): string => {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const stringType = (s: JsonSchema): FieldType => {
  switch (s.format) {
    case "date":
    case "date-time":
      return ft.date as FieldType;
    case "time":
      return ft.time as FieldType;
    case "email":
      return ft.email as FieldType;
    case "uri":
    case "url":
      return ft.url as FieldType;
    case "color":
      return ft.color as FieldType;
    case "textarea":
      return ft.textml as FieldType;
  }
  return (s.maxLength && s.maxLength > 200 ? ft.textml : ft.text) as FieldType;
};

const simpleType = (s: JsonSchema): FieldType | null => {
  if (s.enum) return ft.lov as FieldType;
  switch (mainType(s)) {
    case "string":
      return stringType(s);
    case "integer":
      return ft.int as FieldType;
    case "number":
      return ft.dec as FieldType;
    case "boolean":
      return ft.bool as FieldType;
  }
  return null;
};

// - true when the field value is edited w/ a form generated from its schema
export const hasSchemaForm = (f: Field): boolean =>
  f.type === ft.json &&
  !!f.schema &&
  typeof f.schema === "object" &&
  !!f.schema.properties &&
  typeof f.schema.properties === "object";

// - fields of the properties of a schema (ids prefixed w/ the parent id)
export const schemaFields = (
  schema: JsonSchema,
  parentId: string,
): SchemaProp[] =>
  Object.entries(schema.properties || {}).map(([key, p]) => {
    const prop: JsonSchema = p && typeof p === "object" ? p : {};
    const field: Field = {
      id: `${parentId}-${key}`,
      label: prop.title || keyToLabel(key),
      type: ft.text as FieldType,
      required: !!schema.required?.includes(key),
      help: prop.description,
    };
    let width = 6;
    if (prop.minimum !== undefined) field.min = prop.minimum;
    if (prop.maximum !== undefined) field.max = prop.maximum;
    if (prop.minLength !== undefined) field.minLength = prop.minLength;
    if (prop.maxLength !== undefined) field.maxLength = prop.maxLength;
    if (prop.pattern) field.regExp = prop.pattern;
    const type = mainType(prop);
    const simple = simpleType(prop);
    if (simple) {
      field.type = simple;
      if (prop.enum) {
        field.list = prop.enum.map((v) => ({ id: v, text: String(v) }));
      }
      if (simple === ft.textml) width = 12;
    } else if (type === "array") {
      const itemType = prop.items && !prop.items.enum && simpleType(prop.items);
      if (itemType && arrayTypes.includes(itemType)) {
        field.type = itemType;
        field.isArray = true;
      } else {
        field.type = ft.json as FieldType;
      }
      width = 12;
    } else {
      // - object (nested form) or anything else (edited as JSON)
      field.type = ft.json as FieldType;
      if (type === "object" && prop.properties) field.schema = prop;
      width = 12;
    }
    return { key, field, width };
  });

// - JSON value of a field (an object, or JSON5 text not parsed yet)
// - true when the text (or value) is JSON5 for an object (can show the form)
export const isJsonObject = (value: unknown): boolean => {
  if (value === null || value === undefined || value === "") return true;
  if (typeof value !== "string") {
    return typeof value === "object" && !Array.isArray(value);
  }
  try {
    const v = JSON5.parse(value);
    return !!v && typeof v === "object" && !Array.isArray(v);
  } catch {
    return false;
  }
};

export const jsonObject = (value: unknown): Record<string, unknown> => {
  let v = value;
  if (typeof v === "string") {
    try {
      v = JSON5.parse(v);
    } catch {
      v = null;
    }
  }
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
};

// - value of a property -> value of its field
export const propToFieldValue = (f: Field, v: unknown): unknown => {
  if (f.type === ft.lov) {
    return v === undefined || v === null
      ? undefined
      : { id: v, name: String(v) };
  }
  return v;
};

const toNumber = (v: unknown): unknown => {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : v;
};

// - change of the field of a property -> new value of the property
//   (undefined: the property is removed)
export const fieldChangeToProp = (f: Field, evt: FieldChangeArg): unknown => {
  const target = "target" in evt ? evt.target : null;
  if (f.type === ft.bool) {
    return !!target?.checked;
  }
  const v = target ? target.value : (evt as { value: unknown }).value;
  if (f.isArray) {
    if (!Array.isArray(v)) return undefined;
    return f.type === ft.int || f.type === ft.dec ? v.map(toNumber) : v;
  }
  if (f.type === ft.lov) {
    if (v === "" || v === undefined || v === null) return undefined;
    // - the select gives text: back to the value in the enum
    const item = f.list?.find((i) => String(i.id) === String(v));
    return item ? item.id : v;
  }
  if (f.type === ft.int || f.type === ft.dec) {
    return toNumber(v);
  }
  // - json w/o schema: the text typed (parsed when saved, parseJsonProps)
  return v === "" || v === null ? undefined : v;
};

// - before saving: the properties edited as JSON text become JSON
export const parseJsonProps = (value: unknown, schema: JsonSchema): unknown => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }
  const out: Record<string, unknown> = {
    ...(value as Record<string, unknown>),
  };
  schemaFields(schema, "").forEach(({ key, field }) => {
    const v = out[key];
    if (field.type !== ft.json || v === undefined) return;
    if (field.schema) {
      out[key] = parseJsonProps(v, field.schema);
    } else if (typeof v === "string") {
      try {
        out[key] = JSON5.parse(v);
      } catch {
        // - left as text (the API answers w/ an error if it is not JSON)
      }
    }
  });
  return out;
};
