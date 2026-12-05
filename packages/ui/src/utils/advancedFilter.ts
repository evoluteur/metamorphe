/*
  Metamorphe :: utils/advancedFilter.ts

  Helpers for the filters of the List and Cards views.
  Filters live in the URL query string, one condition per field,
  using the REST API syntax: "{fieldId}={operator}.{value}" (ex: "title=ct.abc").

  https://github.com/evoluteur/metamorphe
  (c) 2026 Olivier Giulieri
*/

import config from "config";
import { fieldTypes as ft, fieldIsArray } from "utils/dico";
import { getModel } from "utils/moMa";
import { i18n_filters, i18n_tags, i18n_visibility } from "i18n/i18n";
import type { Field, FieldType, LovListItem, Model } from "types/model";
import type { ManyQueryOptions } from "types/api";

export type FilterOperator =
  | "eq"
  | "ne"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "ct"
  | "nct"
  | "sw"
  | "fw"
  | "in"
  | "1"
  | "0"
  | "null"
  | "nn"
  // - between (from included, to excluded), ex: a range of a chart
  | "bw"
  // - between (both included), ex: an advanced filter on a number
  | "bt";

export interface Filter {
  fieldId: string;
  operator: FilterOperator;
  /** Value as in the URL (comma-separated ids for "in") */
  value: string;
}

// - query parameters which are not field filters
export const reservedParams = ["order", "page", "pageSize", "search", "select"];

// - operators which do not take a value
export const noValueOperators: FilterOperator[] = ["1", "0", "null", "nn"];

const textOps: FilterOperator[] = [
  "ct",
  "nct",
  "sw",
  "fw",
  "eq",
  "ne",
  "null",
  "nn",
];
const numOps: FilterOperator[] = [
  "eq",
  "ne",
  "gt",
  "gte",
  "lt",
  "lte",
  "bt",
  "null",
  "nn",
];
const boolOps: FilterOperator[] = ["1", "0"];
const lovOps: FilterOperator[] = ["in", "null", "nn"];
const emptyOps: FilterOperator[] = ["null", "nn"];
// - many values: "=" is "one of the values is"
const arrayOps: FilterOperator[] = ["ct", "nct", "eq", "ne", "null", "nn"];

const allOps = new Set<string>([
  ...textOps,
  ...numOps,
  ...boolOps,
  ...lovOps,
  "bw",
]);

// - operators available for a field (depends on its type)
export const fieldOperators = (f: Field): FilterOperator[] => {
  // - a tag: one name ("_tag=name")
  if (f.id === tagFilterId) {
    return ["eq"];
  }
  // - visibility: one or several of the values
  if (f.id === visibilityFilterId) {
    return ["in"];
  }
  if (fieldIsArray(f)) {
    // - many records (lov w/ an object): "is any of", empty, not empty
    return f.type === ft.lov ? lovOps : arrayOps;
  }
  switch (f.type) {
    case ft.text:
    case ft.textml:
    case ft.md:
    case ft.email:
    case ft.url:
      return textOps;
    case ft.int:
    case ft.dec:
    case ft.money:
    case ft.date:
    case ft.time:
      return numOps;
    case ft.bool:
      return boolOps;
    case ft.lov:
      return lovOps;
    default:
      return emptyOps;
  }
};

export const filterableFields = (fields: Field[] = []): Field[] =>
  fields.filter((f) => !f.noFilters && f.type !== ft.json);

// - filters which are not fields of the model (the API knows them):
//   favorite of the user, number of comments, tag, visibility
export const tagFilterId = "_tag";
export const visibilityFilterId = "visibility";
// - ids of the filters which are not fields of the model
export const systemFilterIds = [
  "_favorite",
  "_comments",
  tagFilterId,
  visibilityFilterId,
];
export const isSystemFilter = (id: string): boolean =>
  systemFilterIds.includes(id) || recordInfoFilterIds.includes(id);
// - filters on the columns added to the tables: dates of creation and last
//   update, users who created and last updated the records
export const recordInfoFilterIds = [
  "_created_at",
  "_updated_at",
  "_created_by",
  "_updated_by",
];
// - section of a filter: fields, each collection, favorite..., record info
const filterGroup = (id: string): string =>
  recordInfoFilterIds.includes(id)
    ? "info"
    : systemFilterIds.includes(id)
      ? "system"
      : id.includes(".")
        ? "collec:" + id.slice(0, id.indexOf("."))
        : "fields";
/** A separator before this filter (it starts a new section of the list) */
export const startsFilterGroup = (fields: Field[], idx: number): boolean =>
  idx > 0 && filterGroup(fields[idx].id) !== filterGroup(fields[idx - 1].id);
const systemFilterFields = (model: Model | null | undefined): Field[] => {
  if (!model || model.dataSource) return [];
  const sys: Field[] = [
    {
      id: "_favorite",
      type: ft.bool as FieldType,
      label: i18n_filters.favorite,
    },
  ];
  if (config.withComments) {
    sys.push({
      id: "_comments",
      type: ft.int as FieldType,
      label: i18n_filters.comments,
    });
  }
  sys.push({
    id: tagFilterId,
    type: ft.text as FieldType,
    label: i18n_tags.tag,
  });
  if (config.withVisibility) {
    sys.push({
      id: visibilityFilterId,
      type: ft.lov as FieldType,
      label: i18n_visibility.label,
      list: ["private", "managed", "public"].map((v) => ({
        id: v,
        text: i18n_visibility[v],
      })),
    });
  }
  // - record info (dates as "date": compared w/ a day)
  if (config.withTimestamp) {
    sys.push(
      {
        id: "_created_at",
        type: ft.date as FieldType,
        label: i18n_filters.createdAt,
      },
      {
        id: "_updated_at",
        type: ft.date as FieldType,
        label: i18n_filters.updatedAt,
      },
    );
  }
  if (config.withWhoIs) {
    // - lists of the users fetched from the API (lov of the model)
    sys.push(
      {
        id: "_created_by",
        type: ft.lov as FieldType,
        label: i18n_filters.createdBy,
      },
      {
        id: "_updated_by",
        type: ft.lov as FieldType,
        label: i18n_filters.updatedBy,
      },
    );
  }
  return sys;
};

// - fields of the record a lov field points to ("wine.type": the records
// - whose wine is of this type), w/ the lov field in their label ("Wine ›
// - Type"); lov fields w/ one value, to an object stored in a table; not
// - the fields of that object pointing back to this one
const lovFilterFields = (model: Model | null | undefined): Field[] => {
  if (!model || model.dataSource) return [];
  return filterableFields(model.fields)
    .filter((f) => f.type === ft.lov && !f.isArray && !!f.object && !f.pii)
    .flatMap((f) => {
      const om = getModel(f.object);
      if (!om || om.dataSource) return [];
      const title = f.labelShort || f.label;
      return filterableFields(om.fields)
        .filter(
          (of) => !of.pii && !(of.type === ft.lov && of.object === model.id),
        )
        .map((of) => ({
          ...of,
          id: `${f.id}.${of.id}`,
          label: `${f.label} › ${of.label}`,
          labelShort: `${title} › ${of.labelShort || of.label}`,
        }));
    });
};

/** Is it the filter of a field of a collection ("albums.year") or of the
 *  record of a lov field ("wine.type") */
export const isCollecFilter = (id: string): boolean => id.includes(".");

// - fields of the rows of the collections ("albums.year": the records w/ at
// - least one such row), w/ their collection in their label ("Albums › Year");
// - not the field linking the rows to the record
const collecFilterFields = (model: Model | null | undefined): Field[] => {
  if (!model || model.dataSource) return [];
  return (model.collections || []).flatMap((c) => {
    const cm = c.object ? getModel(c.object) : null;
    if (!cm || cm.dataSource) return [];
    const title = c.title || cm.title || c.id;
    return filterableFields(cm.fields)
      .filter(
        (f) =>
          !f.pii &&
          !(f.type === ft.lov && f.object === model.id) &&
          f.column !== c.column,
      )
      .map((f) => ({
        ...f,
        id: `${c.id}.${f.id}`,
        label: `${title} › ${f.label}`,
        labelShort: `${title} › ${f.labelShort || f.label}`,
      }));
  });
};

/** Fields which can be filtered: of the model, of the records of its lov
 *  fields, of its collections, then favorite, comments, tag, visibility */
export const filterFields = (model: Model | null | undefined): Field[] => [
  ...filterableFields(model?.fields),
  ...lovFilterFields(model),
  ...collecFilterFields(model),
  ...systemFilterFields(model),
];

export const needsValue = (op: FilterOperator): boolean =>
  !noValueOperators.includes(op);

// - parse the URL query into a list of filters (ignores unknown fields)
export const parseFilters = (
  query: ManyQueryOptions,
  fields: Field[] = [],
): Filter[] => {
  const filters: Filter[] = [];
  const fieldIds = new Set(fields.map((f) => f.id));
  Object.keys(query || {}).forEach((key) => {
    if (reservedParams.includes(key) || !fieldIds.has(key)) {
      return;
    }
    const raw = query[key];
    if (raw === undefined || raw === "") {
      return;
    }
    const s = String(Array.isArray(raw) ? raw[0] : raw);
    // - a tag: its name only
    if (key === tagFilterId) {
      filters.push({ fieldId: key, operator: "eq", value: s });
      return;
    }
    const dot = s.indexOf(".");
    const operator = dot > -1 ? s.slice(0, dot) : s;
    // - list of values: one value ("2") or "eq.2" is "is any of" ("in.2")
    const f = fields.find((x) => x.id === key);
    if (f?.type === ft.lov) {
      if (
        operator === "eq" ||
        (dot < 0 && operator !== "null" && operator !== "nn")
      ) {
        filters.push({
          fieldId: key,
          operator: "in",
          value: dot > -1 ? s.slice(dot + 1) : s,
        });
        return;
      }
    }
    if (allOps.has(operator)) {
      filters.push({
        fieldId: key,
        operator: operator as FilterOperator,
        value: dot > -1 ? s.slice(dot + 1) : "",
      });
    }
  });
  return filters;
};

// - URL value of a filter (ex: "ct.abc", "nn")
export const filterParam = (flt: Filter): string =>
  flt.fieldId === tagFilterId
    ? flt.value
    : needsValue(flt.operator)
      ? `${flt.operator}.${flt.value}`
      : flt.operator;

// - new query w/ the filter added or replaced (back to the first page)
export const setFilter = (
  query: ManyQueryOptions,
  flt: Filter,
  previousFieldId?: string,
): ManyQueryOptions => {
  const q: ManyQueryOptions = { ...query };
  delete q.page;
  if (previousFieldId) {
    delete q[previousFieldId];
  }
  q[flt.fieldId] = filterParam(flt);
  return q;
};

export const removeFilter = (
  query: ManyQueryOptions,
  fieldId: string,
): ManyQueryOptions => {
  const q: ManyQueryOptions = { ...query };
  delete q.page;
  delete q[fieldId];
  return q;
};

export const setSearch = (
  query: ManyQueryOptions,
  search: string,
): ManyQueryOptions => {
  const q: ManyQueryOptions = { ...query };
  delete q.page;
  if (search) {
    q.search = search;
  } else {
    delete q.search;
  }
  return q;
};

// - remove all filters and search (keeps sorting and page size)
export const clearFilters = (query: ManyQueryOptions): ManyQueryOptions => {
  const q: ManyQueryOptions = {};
  if (query.order) {
    q.order = query.order;
  }
  if (query.pageSize) {
    q.pageSize = query.pageSize;
  }
  return q;
};

// - readable value of a filter (lov ids are replaced by their names)
export const filterValueText = (
  flt: Filter,
  list: LovListItem[] = [],
): string => {
  if (!needsValue(flt.operator)) {
    return "";
  }
  if (flt.operator === "bw" || flt.operator === "bt") {
    return flt.value.replace(",", " – ");
  }
  if (flt.operator === "in") {
    return flt.value
      .split(",")
      .map((id) => list.find((li) => String(li.id) === id)?.text || id)
      .join(", ");
  }
  return flt.value;
};

const filters = {
  fieldOperators,
  filterableFields,
  needsValue,
  parseFilters,
  filterParam,
  setFilter,
  removeFilter,
  setSearch,
  clearFilters,
  filterValueText,
};

export default filters;
