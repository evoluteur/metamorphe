/*
  @metamorphe/ui :: dao/mapping.ts

  Conversion between the REST payloads and the shapes expected by the views.

  Records: the API returns fields of type "lov" as 3 flat columns
  ("category", "category_txt", "category_icon") while the UI expects
  a single object value ({ id, name, icon })
*/

import { fieldTypes as ft, fieldIsText, fieldIsArray } from "utils/dico";
import { dateString, decimalString } from "utils/format";
import JSON5 from "json5";
import { i18n_charts } from "i18n/i18n";
import { parseJsonProps } from "utils/jsonSchema";
import type {
  ChartDatum,
  Field,
  LovValue,
  LovListItem,
  Model,
  RecordData,
} from "types/model";
import type { ModelDef, StatsData } from "types/api";
import type { ModelInput } from "types/model";

//#region  ----- Records ----------------------------

const lovValue = (row: RecordData, f: Field): LovValue | null => {
  const id = row[f.id];
  if (id === null || id === undefined || id === "") {
    return null;
  }
  const value: LovValue = {
    id,
    name: row[f.id + "_txt"],
  };
  if (f.lovIcon && row[f.id + "_icon"]) {
    value.icon = row[f.id + "_icon"];
  }
  return value;
};

// - convert one record from the API into the shape used by the views
export const restToRecord = (
  fields: (Field | string)[] | undefined,
  row: RecordData,
): RecordData => {
  const record: RecordData = { ...row };
  (fields as Field[])?.forEach((f) => {
    if (f?.type === ft.lov && fieldIsArray(f)) {
      // - many records: ids and names (in the same order) -> [{ id, name }]
      const ids = row[f.id];
      const names = (row[f.id + "_txt"] as unknown[] | null) || [];
      record[f.id] = Array.isArray(ids)
        ? ids.map((id, i) => ({ id, name: names[i] ?? "" }))
        : null;
      delete record[f.id + "_txt"];
    } else if (f?.type === ft.lov) {
      record[f.id] = lovValue(row, f);
      delete record[f.id + "_txt"];
      delete record[f.id + "_icon"];
    }
  });
  return record;
};

// - values filled in by the chat (as sent to the API: lov = id) into the
//   shape of the views (lov = { id, name } w/ the name from the list)
export const valuesToRecord = (
  fields: Field[] | undefined,
  values: RecordData,
  // - lists of values not in the model yet (just loaded)
  lists?: Record<string, LovListItem[] | undefined>,
): RecordData => {
  const record: RecordData = { ...values };
  fields?.forEach((f) => {
    if (f.type === ft.lov && fieldIsArray(f) && f.id in values) {
      // - many records: ids (or { id, name }) -> [{ id, name }]
      const items = values[f.id];
      record[f.id] = Array.isArray(items)
        ? items.map((v) =>
            v && typeof v === "object" && "id" in v
              ? {
                  id: (v as { id: unknown }).id,
                  name: (v as { name?: string }).name ?? "",
                }
              : { id: v, name: "" },
          )
        : null;
      return;
    }
    if (f.type === ft.lov && f.id in values) {
      let id = values[f.id];
      // - an id w/ its name (ex: the parent of a new record of a collection)
      let name: string | undefined;
      if (id && typeof id === "object" && "id" in id) {
        name = (id as { name?: string }).name;
        id = (id as { id: unknown }).id;
      }
      if (id === null || id === undefined || id === "") {
        record[f.id] = null;
      } else {
        const list = f.list || lists?.[f.id];
        const item = list?.find((i) => String(i.id) === String(id));
        record[f.id] = {
          id,
          name: item?.text ?? name ?? "",
          ...(item?.icon ? { icon: item.icon } : {}),
        };
      }
    }
  });
  return record;
};

export const restToRecords = (
  fields: (Field | string)[] | undefined,
  rows: RecordData[] | null | undefined,
): RecordData[] => (rows || []).map((row) => restToRecord(fields, row));

const toJsonValue = (value: unknown): unknown => {
  if (value === null || value === "") {
    return null;
  }
  // - JSON5 (the editor of json fields allows comments, trailing commas...)
  if (typeof value === "string") {
    try {
      return JSON5.parse(value);
    } catch {
      return value;
    }
  }
  return value;
};

const toDateValue = (value: unknown): string | null => {
  if (!value) {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value as string);
  return isNaN(date.getTime()) ? null : date.toISOString();
};

// - convert a record (or a partial record) from the views into an API payload
export const recordToRest = (
  model: Model,
  data: RecordData,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};
  model.fields.forEach((f) => {
    const value = data[f.id];
    if (value === undefined || f.readOnly) {
      return;
    }
    if (fieldIsArray(f)) {
      // - many values: each value converted, empty values dropped
      const itemDef = { ...f, isArray: false };
      const items = (Array.isArray(value) ? value : [])
        .map(
          (item) =>
            recordToRest({ fields: [itemDef] } as Model, { [f.id]: item })[
              f.id
            ],
        )
        .filter((item) => item !== null && item !== undefined && item !== "");
      payload[f.id] = items.length ? items : null;
      return;
    }
    switch (f.type) {
      case ft.lov:
        // - { id, name } from the forms, or the id itself (import of a CSV)
        payload[f.id] =
          value !== null && typeof value === "object"
            ? ((value as LovValue).id ?? null)
            : value === ""
              ? null
              : value;
        break;
      case ft.bool:
        payload[f.id] = !!value;
        break;
      case ft.date:
        payload[f.id] = toDateValue(value);
        break;
      case ft.time:
        payload[f.id] = value || null;
        break;
      case ft.json:
        payload[f.id] = f.schema
          ? parseJsonProps(toJsonValue(value), f.schema)
          : toJsonValue(value);
        break;
      case ft.int:
      case ft.dec:
      case ft.money:
        payload[f.id] = value === "" ? null : value;
        break;
      default:
        payload[f.id] = value;
    }
  });
  // - visibility (system field, not in the model)
  if (["private", "managed", "public"].includes(data.visibility as string)) {
    payload.visibility = data.visibility;
  }
  return payload;
};
//#endregion

//#region  ----- Analytics ----------------------------

// - the chart end-point returns rows of { id, label, value }
// - id of the group of the other values (text fields: the values after the
// - most frequent ones)
export const chartOtherId = "_other";

// - ranges (numbers, dates) w/ "from" (included) and "to" (excluded); ranges
// - of numbers have no label (made by getChart, in the format of the field)
export const restToChart = (rows: RecordData[] | null): ChartDatum[] =>
  (rows || [])
    .filter(
      (row) =>
        (row.label !== null && row.label !== undefined) ||
        (row.from !== null && row.from !== undefined),
    )
    .map((row) => ({
      id: row.id ?? row.from ?? row.label,
      label:
        String(row.id) === chartOtherId
          ? i18n_charts.other
          : String(row.label ?? ""),
      value: Number(row.value),
      ...(row.from !== null && row.from !== undefined
        ? { from: String(row.from), to: String(row.to) }
        : {}),
      ...(row.by_id !== null && row.by_id !== undefined
        ? { byId: String(row.by_id), byLabel: String(row.by_label ?? "") }
        : {}),
    }))
    .filter((datum) => datum.value > 0);

const decimalStats = ["avg", "stddev", "variance"] as const;
const rawStats = ["min", "max", "sum"] as const;
const lengthStats = ["minLength", "maxLength"] as const;

// - the stats end-point returns one object per field (w/ the nulls count),
//   the view expects one object per field starting w/ the nulls count
export const restToStats = (model: Model, data: StatsData): StatsData => {
  const stats: StatsData = {};
  model.fields.forEach((f) => {
    const aggregations = data?.[f.id];
    const fieldStats: Record<string, unknown> = {
      nulls: aggregations?.nulls ?? 0,
    };
    // - string fields: min and max length
    lengthStats.forEach((stat) => {
      const value = aggregations?.[stat];
      if (value !== undefined && value !== null) {
        fieldStats[stat] = value;
      }
    });
    if (aggregations && (!fieldIsText(f) || f.type === ft.time)) {
      rawStats.forEach((stat) => {
        const value = aggregations[stat];
        if (value !== undefined && value !== null) {
          fieldStats[stat] = value;
        }
      });
      decimalStats.forEach((stat) => {
        const value = aggregations[stat];
        if (value !== undefined && value !== null) {
          fieldStats[stat] = value === 0 ? value : decimalString(value);
        }
      });
    }
    stats[f.id] = fieldStats;
  });
  stats.count = data?.count || 0;
  stats.updated_at_max = data?.u_date_max;
  stats.updated_at_week_count = data?.u_date_week_count;
  stats.created_at_min = data?.c_date_min;
  return stats;
};
//#endregion

//#region  ----- Models ----------------------------

// - value of a property path in a record ("wine.name")
const pathValue = (data: RecordData, path: string): unknown =>
  path
    .split(".")
    .reduce<unknown>(
      (v, p) => (v && typeof v === "object" ? (v as RecordData)[p] : undefined),
      data,
    );

// - "{firstname} {lastname}" => (d) => d.firstname + " " + d.lastname
// Date fields are shown formatted (not as ISO strings).
export const templateToFunction = (
  template: string,
  fields: Pick<Field, "id" | "type">[] = [],
) => {
  const dateTypes: Record<string, string> = {};
  fields.forEach((f) => {
    if (f.type === "date") dateTypes[f.id] = f.type;
  });
  return (data: RecordData): string =>
    template.replace(/\{([\w.]+)\}/g, (_, path: string) => {
      const v = pathValue(data, path);
      if (v === null || v === undefined) return "";
      if (typeof v === "object") {
        return String((v as { name?: unknown }).name ?? "");
      }
      if (dateTypes[path] === "date") return dateString(v);
      return String(v);
    });
};

// - convert a model from the API (full model) into a UI model
export const restToModel = (def: ModelDef): ModelInput => {
  const m: Record<string, unknown> = structuredClone(def);
  delete m._version;
  delete m._updatedAt;
  m.fields = (def.fields || []).filter((f) => !f.onlyDB);
  if (typeof def.titleFunction === "string" && def.titleFunction) {
    m.titleFunction = templateToFunction(def.titleFunction, def.fields);
  } else {
    delete m.titleFunction;
  }
  return m as unknown as ModelInput;
};
//#endregion

const mapping = {
  restToModel,
  templateToFunction,
  restToRecord,
  restToRecords,
  recordToRest,
  restToChart,
  restToStats,
};

export default mapping;
