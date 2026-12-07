/*!
Evolutility-UI-React
https://github.com/evoluteur/evolutility-ui-react
(c) 2026 Olivier Giulieri
*/

// Helpers for models

import type { Field, FieldType, Model } from "types/model";

// - Supported field types
const ft = {
  text: "text",
  textml: "textmultiline",
  md: "markdown",
  bool: "boolean",
  int: "integer",
  dec: "decimal",
  money: "money",
  date: "date",
  time: "time",
  lov: "lov",
  // list: "list", // many values for one field (behave like tags - an array of strings or id?)
  // html: "html",
  // formula: "formula", // maybe a field attribute rather than a field type
  email: "email",
  image: "image",
  doc: "document",
  // geoloc: 'geolocation',
  url: "url",
  color: "color",
  // hidden: "hidden",
  json: "json",
  // rating: 'rating',
  // widget: 'widget'
} as const satisfies Record<string, FieldType>;

export const fieldTypes = ft;
export const fieldTypeStrings: FieldType[] = Object.keys(ft).map(
  (k) => ft[k as keyof typeof ft],
);

// - types which can hold many values (isArray: true); lov: records of
// - another object (w/ "object")
export const arrayTypes: FieldType[] = [
  ft.text,
  ft.int,
  ft.dec,
  ft.date,
  ft.email,
  ft.url,
  ft.lov,
];
// - many values (a list of values of the field type)
export const fieldIsArray = (f: Field): boolean =>
  !!f.isArray && arrayTypes.includes(f.type);

export const fieldIsNumber = (f: Field): boolean =>
  f.type === ft.int || f.type === ft.dec || f.type === ft.money;

export const fieldIsDateOrTime = (f: Field): boolean =>
  f.type === ft.date || f.type === ft.time;

export const fieldIsNumeric = (f: Field): boolean =>
  fieldIsNumber(f) || fieldIsDateOrTime(f);

// - fields in charts: lists of values (also w/ many values), booleans,
// - numbers (by value, or by range), dates (by month, year or decade), text
// - w/ "inCharts" (also w/ many values; ex: a state, not a title)
export const fieldChartable = (f: Field): boolean =>
  f.type === ft.lov ||
  (f.type === ft.text && !!f.inCharts) ||
  (!fieldIsArray(f) &&
    (f.type === ft.bool || fieldIsNumber(f) || f.type === ft.date));

export const fieldInCharts = (f: Field): boolean =>
  fieldChartable(f) && !f.noCharts;
// - fields of the Graph page: those of the Charts view and all the text
// - fields (the most frequent values)
export const fieldInGraph = (f: Field): boolean =>
  (fieldChartable(f) || f.type === ft.text) && !f.noCharts && !f.pii;
// - fields to split a graph by (its second field): lists of values w/ one
// - value, booleans
export const fieldChartBy = (f: Field): boolean =>
  !f.noCharts &&
  !f.pii &&
  ((f.type === ft.lov && !fieldIsArray(f)) || f.type === ft.bool);
export const fieldInStats = (f: Field): boolean =>
  !fieldIsArray(f) && fieldIsNumeric(f) && !f.noStats;
export const fieldInSearch = (f: Field): boolean | undefined => f.inSearch;
// export const fieldInSearch = (f) => f.inSearch || (f.inMany && fieldIsText(f));

export const fieldIsText = (f: Field): boolean =>
  ([ft.text, ft.textml, ft.md, ft.url, ft.email] as FieldType[]).includes(
    f.type,
  );

export const fieldId2Field = (
  fieldIds: string[] | undefined,
  fieldsH: Record<string, Field>,
): (Field | undefined)[] | null => fieldIds?.map((id) => fieldsH[id]) || null;

export const allStats = ["avg", "stddev", "variance", "min", "max"] as const;
export const fieldStatsFunctions = (f: Field): readonly string[] => {
  if (fieldIsDateOrTime(f)) {
    return ["avg", "stddev", "min", "max"];
  }
  return allStats;
};

const dico = {
  fieldTypes,
  fieldTypeStrings,
  fieldIsText,
  fieldIsNumber,
  fieldIsArray,
  fieldIsDateOrTime,
  fieldIsNumeric,
  fieldInCharts,
  fieldChartable,
  fieldId2Field,
};

export default dico;

// - charts of the number of records of a collection of each record (ex: the
// - albums of each artist): "fields" w/ the id "_count_{collection id}"
export const chartCountPrefix = "_count_";
export const isChartCount = (f: Field | null | undefined) =>
  !!f?.id?.startsWith(chartCountPrefix);
export const chartCountFields = (
  m: Model | null | undefined,
  label: (title: string) => string,
): Field[] =>
  (m?.collections || [])
    .filter((c) => c.object || c.column)
    .map(
      (c) =>
        ({
          id: chartCountPrefix + c.id,
          type: ft.int,
          label: label(c.title || c.id),
        }) as Field,
    );
