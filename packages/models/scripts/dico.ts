/*!
 * evolutility :: utils/dico.ts
 * Helper functions for metadata
 *
 * https://github.com/evoluteur/evolutility
 * (c) 2026 Olivier Giulieri
 */

import { config } from "../config.ts";
import { FieldType as ft, type Field } from "./types.ts";

export const systemFields: Partial<Field>[] = [];

if (config.wTimestamp) {
  systemFields.push(
    { type: ft.datetime, column: config.createdDateColumn },
    { type: ft.datetime, column: config.updatedDateColumn },
  );
}
if (config.wWhoIs) {
  systemFields.push(
    { type: ft.integer, column: "created_by" },
    { type: ft.integer, column: "updated_by" },
  );
}
if (config.wVisibility && config.wWhoIs) {
  systemFields.push({ type: ft.text, column: "visibility" });
}

export const fieldInMany = (f: Field): boolean => !!(f.inList || f.inMany);
// - types which can hold many values (isArray: true)
export const arrayTypes: string[] = [
  ft.text,
  ft.integer,
  ft.decimal,
  ft.date,
  ft.email,
  ft.url,
  // - records of another object (w/ "object"): a list of ids
  ft.lov,
];
// - many values (Postgres array)
export const fieldIsArray = (f: Field): boolean =>
  !!f.isArray && arrayTypes.includes(f.type);
export const fieldIsNumber = (f: Field): boolean =>
  !fieldIsArray(f) &&
  (f.type === ft.integer || f.type === ft.decimal || f.type === ft.money);
export const fieldIsText = (f: Field): boolean =>
  !fieldIsArray(f) &&
  (
    [
      ft.text,
      ft.textmultiline,
      ft.url,
      ft.html,
      ft.markdown,
      ft.email,
    ] as string[]
  ).includes(f.type);
export const fieldIsDateOrTime = (f: Field): boolean =>
  !fieldIsArray(f) &&
  (f.type === ft.date || f.type === ft.datetime || f.type === ft.time);
export const fieldIsNumeric = (f: Field): boolean =>
  fieldIsNumber(f) || fieldIsDateOrTime(f);
// - fields in charts: lists of values (also w/ many values), booleans,
// - numbers, dates, text w/ "inCharts" (ex: a state, not a title)
export const fieldChartable = (f: Field): boolean =>
  f.type === ft.lov ||
  (f.type === ft.text && !!f.inCharts) ||
  (!fieldIsArray(f) &&
    (f.type === ft.boolean ||
      fieldIsNumber(f) ||
      f.type === ft.date ||
      f.type === ft.datetime));

export const fieldInCharts = (f: Field): boolean =>
  fieldChartable(f) && !f.noCharts;
