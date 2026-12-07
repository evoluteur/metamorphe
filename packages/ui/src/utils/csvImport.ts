// Evolutility-UI-React :: utils/csvImport.ts

// Builds a model (object and fields) from the content of a CSV (or JSON)
// file and converts its rows into records of this model.
// A "lov" column becomes a dropdown: the server creates an (empty) table of
// values w/ the model, the values are added to it, and the records get the
// ids the database gave them.

import type { ModelDef } from "types/api";
import type { CsvData } from "./csv";

export type ImportFieldType =
  | "text"
  | "textmultiline"
  | "markdown"
  | "integer"
  | "decimal"
  | "boolean"
  | "date"
  | "email"
  | "url"
  | "lov"
  | "json";

export const importFieldTypes: ImportFieldType[] = [
  "text",
  "textmultiline",
  "markdown",
  "integer",
  "decimal",
  "boolean",
  "date",
  "email",
  "url",
  "lov",
  "json",
];

export interface ImportField {
  /** Index of the column in the CSV */
  column: number;
  /** Imported (false: column ignored) */
  include: boolean;
  id: string;
  label: string;
  type: ImportFieldType;
}

export interface ImportConfig {
  id: string;
  name: string;
  namePlural: string;
  world: string;
  fields: ImportField[];
}

// - names the server uses for its own columns
const reservedIds = [
  "id",
  "visibility",
  "created_at",
  "updated_at",
  "created_by",
  "updated_by",
];

/** "Release Date (UTC)" => "release_date_utc" (valid SQL identifier) */
export const slug = (txt: string): string => {
  const s = txt
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);
  return /^[a-z_]/.test(s) ? s : s ? "f_" + s : "";
};

// #region ---------------- Types ----------------
const reBool = /^(true|false|yes|no|y|n|oui|non|0|1)$/i;
const reInt = /^[-+]?\d{1,15}$/;
const reDec = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const reIsoDate =
  /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[-+]\d{2}:?\d{2})?)?$/;
const reSlashDate = /^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$/;
const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const reUrl = /^https?:\/\/\S+$/i;

const isJsonText = (v: string): boolean => {
  if (!/^[[{]/.test(v)) return false;
  try {
    const o = JSON.parse(v);
    return !!o && typeof o === "object";
  } catch {
    return false;
  }
};

/** Type that fits all the (non empty) values of a column */
export const inferType = (values: string[]): ImportFieldType => {
  const vals = values.map((v) => v.trim()).filter((v) => v !== "");
  if (vals.length === 0) return "text";
  const all = (re: RegExp) => vals.every((v) => re.test(v));
  // - nested objects and lists (from JSON files)
  if (vals.every(isJsonText)) return "json";
  // - only 0/1 is a number (a boolean needs true/false, yes/no...)
  if (all(reBool) && vals.some((v) => !/^[01]$/.test(v))) return "boolean";
  // - zero padded numbers ("007", zip codes...) are text
  const padded = vals.some((v) => /^[-+]?0\d/.test(v));
  if (all(reInt) && !padded) return "integer";
  if (all(reDec) && !padded) return "decimal";
  if (vals.every((v) => reIsoDate.test(v) || reSlashDate.test(v)))
    return "date";
  if (all(reEmail)) return "email";
  if (all(reUrl)) return "url";
  if (vals.some((v) => v.length > 120 || v.includes("\n"))) {
    return "textmultiline";
  }
  return "text";
};
// #endregion

/** Columns always imported as multi-line text */
const longTextColumns = ["notes", "description", "content"];

/** Config guessed from the CSV (ids from the headers, types from the values) */
export const inferConfig = (
  csv: CsvData,
  fileName = "import",
): ImportConfig => {
  const used = new Set<string>(reservedIds.map((r) => "~" + r));
  const fields = csv.headers.map<ImportField>((h, i) => {
    let id = slug(h) || "column_" + (i + 1);
    if (reservedIds.includes(id)) id = "csv_" + id;
    let unique = id;
    for (let n = 2; used.has(unique); n++) unique = `${id}_${n}`;
    used.add(unique);
    return {
      column: i,
      include: h !== "",
      id: unique,
      label: h || "Column " + (i + 1),
      type: longTextColumns.includes(h.trim().toLowerCase())
        ? "textmultiline"
        : inferType(csv.rows.map((r) => r[i])),
    };
  });
  const base = slug(fileName.replace(/\.[^.]+$/, "")) || "import";
  const label = base.replace(/_/g, " ");
  // Singular name: drop a final "s" (but not "ss", like "address")
  const single = /[^s]s$/.test(label) ? label.slice(0, -1) : label;
  return {
    id: base,
    name: single,
    namePlural: label.endsWith("s") ? label : label + "s",
    world: "",
    fields,
  };
};

export interface ConfigProblem {
  /** Where: "id", "fields" or a field id */
  on: string;
  message: string;
}

/** Problems that would make the server refuse the model */
export const checkConfig = (
  c: ImportConfig,
  existingModelIds: string[],
): ConfigProblem[] => {
  const problems: ConfigProblem[] = [];
  if (!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(c.id)) {
    problems.push({ on: "id", message: "id" });
  } else if (existingModelIds.includes(c.id)) {
    problems.push({ on: "id", message: "exists" });
  }
  if (!c.name.trim() || !c.namePlural.trim()) {
    problems.push({ on: "name", message: "name" });
  }
  const fields = c.fields.filter((f) => f.include);
  if (fields.length === 0) problems.push({ on: "fields", message: "none" });
  const ids = new Set<string>();
  fields.forEach((f) => {
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(f.id) || f.id === "id") {
      problems.push({ on: f.id, message: "id" });
    } else if (ids.has(f.id)) {
      problems.push({ on: f.id, message: "unique" });
    }
    ids.add(f.id);
    if (!f.label.trim()) problems.push({ on: f.id, message: "label" });
  });
  return problems;
};

// #region ---------------- Lists of values ----------------
const lovKey = (v: string) => v.trim().toLowerCase();

/** Values of a column for a lov field: distinct (case ignored), sorted */
export const lovValues = (csv: CsvData, column: number): string[] => {
  const seen = new Map<string, string>();
  csv.rows.forEach((r) => {
    const v = (r[column] ?? "").trim();
    if (v !== "" && !seen.has(lovKey(v))) seen.set(lovKey(v), v);
  });
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
};

/** Values of the lov fields to add to their tables, by field id */
export const lovFieldValues = (
  csv: CsvData,
  c: ImportConfig,
): Record<string, string[]> =>
  Object.fromEntries(
    c.fields
      .filter((f) => f.include && f.type === "lov")
      .map((f) => [f.id, lovValues(csv, f.column)]),
  );

/** Ids of the values of the lov fields: { fieldId: { name (lower case): id } } */
export type LovIds = Record<string, Record<string, number>>;
// #endregion

/** Model to save (the server creates the table, and the tables of the lov fields) */
export const buildModel = (c: ImportConfig): ModelDef => {
  const fields = c.fields.filter((f) => f.include);
  const firstText = fields.find((f) => f.type === "text");
  return {
    id: c.id,
    title: capitalize(c.namePlural),
    name: c.name,
    namePlural: c.namePlural,
    icon: "doc/model.svg",
    ...(c.world.trim() ? { world: c.world.trim() } : {}),
    active: true,
    titleField: (firstText || fields[0]).id,
    fields: fields.map((f, i) => ({
      id: f.id,
      type: f.type,
      label: f.label,
      inMany: i < 6,
      ...(f.type === "text" || f.type === "email" ? { inSearch: true } : {}),
      ...(f.type === "textmultiline" ||
      f.type === "markdown" ||
      f.type === "json"
        ? { height: 4 }
        : {}),
    })),
  } as ModelDef;
};

/** Column of the source of each included field (field id -> column name),
 *  saved in the model to refresh the records from the link later */
export const sourceColumns = (
  csv: CsvData,
  c: ImportConfig,
): Record<string, string> =>
  Object.fromEntries(
    c.fields.filter((f) => f.include).map((f) => [f.id, csv.headers[f.column]]),
  );

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// #region ---------------- Values ----------------
/** Value of a record (json fields: objects or lists) */
export type ImportValue = string | number | boolean | object | null;

const bools: Record<string, boolean> = {
  true: true,
  yes: true,
  y: true,
  oui: true,
  "1": true,
  false: false,
  no: false,
  n: false,
  non: false,
  "0": false,
};

/** "2/7/2024" (month first, unless the first number can't be a month) => "2024-02-07" */
const toIsoDate = (v: string): string | null => {
  if (reIsoDate.test(v)) {
    const d = new Date(
      v.includes("T") || v.includes(" ")
        ? v.replace(" ", "T")
        : v + "T00:00:00Z",
    );
    return isNaN(d.getTime()) ? null : v.slice(0, 10);
  }
  const m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  let month = Number(m[1]);
  let day = Number(m[2]);
  if (month > 12) [month, day] = [day, month];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${m[3]}-${pad(month)}-${pad(day)}`;
};

/** Value of the CSV cell for a field of this type (empty or invalid: null) */
export const convertValue = (v: string, type: ImportFieldType): ImportValue => {
  const t = v.trim();
  if (t === "") return null;
  switch (type) {
    case "integer":
      return reInt.test(t) ? Number(t) : null;
    case "decimal": {
      const n = Number(t.replace(",", "."));
      return Number.isFinite(n) ? n : null;
    }
    case "boolean":
      return t.toLowerCase() in bools ? bools[t.toLowerCase()] : null;
    case "date":
      return toIsoDate(t);
    case "json":
      return isJsonText(t) ? (JSON.parse(t) as object) : null;
    default:
      return t;
  }
};

/** Records (keyed by field id) of the CSV rows, for the included fields */
export const buildRecords = (
  csv: CsvData,
  c: ImportConfig,
  // - lov fields: ids of their values (from the database)
  lovIds: LovIds = {},
): Record<string, ImportValue>[] => {
  const fields = c.fields.filter((f) => f.include);
  return csv.rows.map((row) => {
    const rec: Record<string, ImportValue> = {};
    fields.forEach((f) => {
      const v = row[f.column] ?? "";
      rec[f.id] =
        f.type === "lov"
          ? (lovIds[f.id]?.[lovKey(v)] ?? null)
          : convertValue(v, f.type);
    });
    return rec;
  });
};
// #endregion
