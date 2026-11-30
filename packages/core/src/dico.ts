/*!
 * @metamorphe/core :: utils/dico.ts
 * Helper functions for metadata
 */

import config from "./config.ts";
import type { Field } from "./types.ts";

// - Field Types
export const fieldTypes = {
  text: "text",
  textml: "textmultiline",
  bool: "boolean",
  int: "integer",
  dec: "decimal",
  money: "money",
  date: "date",
  // datetime: "datetime",
  time: "time",
  lov: "lov",
  list: "list", // multiple values for one field (behave like tags - return an array of strings)
  html: "html",
  md: "markdown",
  // formula: "formula", // soon to be a field attribute rather than a field type
  email: "email",
  image: "image",
  //geoloc: 'geolocation',
  //doc:'document',
  url: "url",
  color: "color",
  hidden: "hidden",
  json: "json",
  //rating: 'rating',
  //widget: 'widget'
} as const;

const ft = fieldTypes;

// - fields for comments, ratings...
export let systemFields: Partial<Field>[] = []; // system fields to track records creation date, comments...

if (config.wTimestamp) {
  systemFields.push(
    {
      // - record creation date
      type: "datetime",
      column: config.createdDateColumn,
    },
    {
      // - record last update date
      type: "datetime",
      column: config.updatedDateColumn,
    },
  );
}
if (config.wWhoIs) {
  systemFields.push(
    {
      // - record creator (user.id)
      type: "integer",
      column: "created_by",
    },
    {
      // - record last editor (user.id)
      type: "integer",
      column: "updated_by",
    },
  );
}
if (config.wVisibility && config.wWhoIs) {
  systemFields.push({
    // - who can see the record: private, managed, public
    type: "text",
    column: "visibility",
  });
}

// - types which can hold many values (isArray: true); lov: records of
// - another object (w/ "object"), stored as a list of ids (integer[])
export const arrayTypes: string[] = [
  ft.text,
  ft.int,
  ft.dec,
  ft.date,
  ft.email,
  ft.url,
  ft.lov,
];
// - many values (Postgres array). Not a text/number/date field for search, stats, charts...
export const fieldIsArray = (f: Field) =>
  !!f.isArray && arrayTypes.includes(f.type as string);

export const fieldIsNumber = (f: Field) =>
  !fieldIsArray(f) &&
  (f.type === ft.int || f.type === ft.dec || f.type === ft.money);
export const fieldIsText = (f: Field) =>
  !fieldIsArray(f) &&
  ([ft.text, ft.textml, ft.url, ft.html, ft.md, ft.email] as string[]).indexOf(
    f.type as string,
  ) > -1;
export const fieldIsDateOrTime = (f: Field) =>
  !fieldIsArray(f) &&
  (f.type === ft.date || f.type === "datetime" || f.type === ft.time);
export const fieldIsNumeric = (f: Field) =>
  fieldIsNumber(f) || fieldIsDateOrTime(f);

// - fields in charts: lists of values (also w/ many values), booleans,
// - numbers (by value, or by range w/ many values), dates (by month, year or
// - decade), text (also w/ many values: the most frequent values; in the
// - Charts view only w/ "inCharts", ex: a state, not a title)
export const fieldChartable = (f: Field) =>
  f.type === ft.lov ||
  f.type === ft.text ||
  (!fieldIsArray(f) &&
    (f.type === ft.bool ||
      fieldIsNumber(f) ||
      f.type === ft.date ||
      f.type === "datetime"));
// - fields to split a chart by (its second field): lists of values w/ one
// - value, booleans
export const fieldChartBy = (f: Field) =>
  !f.pii &&
  !f.noCharts &&
  ((f.type === ft.lov && !fieldIsArray(f) && !!f.lovTable) ||
    f.type === ft.bool);
export const fieldInCharts = (f: Field) => fieldChartable(f) && !f.noCharts;

export default {
  fieldTypes: ft,

  fieldInMany: (f: Field) => f.inList || f.inMany,

  fieldIsText,
  fieldIsNumber,
  fieldIsArray,
  fieldIsNumeric,
  fieldIsDateOrTime,

  fieldInCharts,
  fieldChartable,
  fieldChartBy,

  systemFields,
};
