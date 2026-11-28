// Evolutility-UI-React :: utils/massUpdate.ts

// Operations of the Mass update view, by field type (as supported by the
// API end-point POST /:entity/massupdate).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { fieldTypes as ft, fieldIsArray } from "utils/dico";
import type { Field } from "types/model";

export type MassOp =
  | "set"
  | "clear"
  | "toggle"
  | "upper"
  | "lower"
  | "capitalize"
  | "trim"
  | "prefix"
  | "suffix"
  | "replace"
  | "add"
  | "multiply"
  | "round"
  | "shiftDays";

const textTypes: string[] = [
  ft.text,
  ft.textml,
  ft.md,
  ft.email,
  ft.url,
  "html",
];
const numTypes: string[] = [ft.int, ft.dec, ft.money];
const otherTypes: string[] = [ft.json, "list", ft.image, "hidden"];

// - fields which can be changed
export const updatableFields = (fields: Field[] = []): Field[] =>
  fields.filter(
    (f) =>
      !f.readOnly &&
      !fieldIsArray(f) &&
      f.id !== "id" &&
      !otherTypes.includes(f.type as string) &&
      (f.type as string) !== "formula",
  );

export const massOps = (f: Field): MassOp[] => {
  if (f.type === ft.bool) return ["set", "toggle"];
  const ops: MassOp[] = f.required ? ["set"] : ["set", "clear"];
  if (textTypes.includes(f.type as string)) {
    return [
      ...ops,
      "upper",
      "lower",
      "capitalize",
      "trim",
      "prefix",
      "suffix",
      "replace",
    ];
  }
  if (numTypes.includes(f.type as string)) {
    return [...ops, "add", "multiply", "round"];
  }
  if (f.type === ft.date) return [...ops, "shiftDays"];
  return ops;
};

// - operations which need no value
export const opHasValue = (op: MassOp) =>
  !["clear", "toggle", "upper", "lower", "capitalize", "trim"].includes(op);

// - "round" takes an optional number of decimals
export const opValueRequired = (op: MassOp) => opHasValue(op) && op !== "round";

// - kind of input for the value of an operation
export type ValueKind = "text" | "number" | "date" | "lov" | "bool" | "days";
export const valueKind = (f: Field, op: MassOp): ValueKind => {
  if (op === "shiftDays" || op === "round") return "days";
  if (op === "add" || op === "multiply") return "number";
  if (op === "prefix" || op === "suffix" || op === "replace") return "text";
  if (f.type === ft.bool) return "bool";
  if (f.type === ft.lov) return "lov";
  if (f.type === ft.date) return "date";
  if (numTypes.includes(f.type as string)) return "number";
  return "text";
};

// - a change being edited in the Mass update form (one field)
export interface ChangeState {
  key: number;
  /** Field id ("" = first field not used by another change) */
  fieldId: string;
  /** Operation ("" = first operation of the field) */
  opId: MassOp | "";
  value: string;
  value2: string;
}

// - what to send to the API, null while the change is incomplete
export const toRequest = (
  field: Field,
  op: MassOp,
  value: string,
  value2: string,
): { field: string; op: MassOp; value?: string; value2?: string } | null => {
  const kind = valueKind(field, op);
  if (opValueRequired(op) && value === "") return null;
  if (kind === "lov" && value === "") return null;
  return {
    field: field.id,
    op,
    value: opHasValue(op)
      ? kind === "bool"
        ? value || "true"
        : value
      : undefined,
    value2: op === "replace" ? value2 : undefined,
  };
};
