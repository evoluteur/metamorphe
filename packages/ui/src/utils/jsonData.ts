// Evolutility-UI-React :: utils/jsonData.ts

// Reads a JSON (or JSON5) file of records as rows and columns, like a CSV
// file (see utils/csv.ts), for the import page.
// Accepted: a list of objects, an object w/ a list of objects (ex:
// { "data": [...] }), or a single object (one record).
// Columns are the keys of the records (in order of first appearance); nested
// objects and lists are kept as JSON text (fields of type "json").

import JSON5 from "json5";
import type { CsvData } from "./csv";

export const jsonDelimiter = "json";

type Rec = Record<string, unknown>;

const isRecord = (v: unknown): v is Rec =>
  !!v && typeof v === "object" && !Array.isArray(v);

// - the records in the JSON value (null: none)
const findRecords = (v: unknown): Rec[] | null => {
  if (Array.isArray(v)) {
    return v.length > 0 && v.every(isRecord) ? v : null;
  }
  if (isRecord(v)) {
    const list = Object.values(v).find(
      (x) => Array.isArray(x) && x.length > 0 && x.every(isRecord),
    );
    return (list as Rec[] | undefined) || [v];
  }
  return null;
};

const cellText = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

// - true when the file is JSON (by its name, or its first character)
export const isJsonFile = (fileName: string, text: string): boolean =>
  /\.json5?$/i.test(fileName) || /^\s*[[{]/.test(text);

/** Records of the JSON text, as headers and rows of text. Throws if the
 *  text is not JSON or has no records. */
export const parseJsonRecords = (text: string): CsvData => {
  const records = findRecords(JSON5.parse(text));
  if (!records) {
    throw new Error("No records");
  }
  const headers: string[] = [];
  const seen = new Set<string>();
  records.forEach((r) =>
    Object.keys(r).forEach((k) => {
      if (!seen.has(k)) {
        seen.add(k);
        headers.push(k);
      }
    }),
  );
  return {
    headers,
    rows: records.map((r) => headers.map((h) => cellText(r[h]))),
    delimiter: jsonDelimiter,
  };
};
