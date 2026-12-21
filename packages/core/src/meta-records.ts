/*!
 * @metamorphe/core :: meta-records.ts
 * Records of the Designer models: their records are the models themselves.
 *  - dataSource "models": one record per model ("object"), id = model id
 *  - dataSource "fields": one record per field ("field"), id = "{model}.{field}"
 * Reads come from the stored models (table "evol_model"), writes go through
 * the model store: validation, table changes, history and hot reload.
 * Mapping and queries here, the end-points are in the API.
 */

import { getModel } from "./model-manager.ts";
import { pageParam, pageSizeParam } from "./sql-select.ts";
import { ModelError } from "./model-store.ts";
import {
  layoutWidth,
  removeLayoutField,
  renameLayoutField,
  setLayoutWidth,
} from "./layout.ts";
import type { Field, Model } from "./types.ts";

export type StoredModel = Model & { _version?: number; _updatedAt?: unknown };
export type Rec = Record<string, unknown>;

// - a stored model w/o its version info
export const stripMeta = (m: StoredModel): Model => {
  const { _version: _v, _updatedAt: _u, ...model } = m;
  return structuredClone(model) as Model;
};

// #region ----- Mapping: models <-> records ----------------------------------

// - model properties edited as fields of an "object" record
export const objectProps = [
  "label",
  "name",
  "namePlural",
  "world",
  "icon",
  "active",
  "position",
  "defaultViewMany",
  "defaultViewOne",
  "recordUrl",
  "noCharts",
  "noStats",
  "softDelete",
  "parent",
  "table",
  "titleField",
  "help",
];

// - field properties edited as fields of a "field" record ("fid" is the field id)
export const fieldProps = [
  "label",
  "type",
  "column",
  "labelShort",
  "cardMaxLength",
  "required",
  "readOnly",
  "inMany",
  "inSearch",
  "inCharts",
  "unique",
  "isArray",
  "pii",
  "minLength",
  "maxLength",
  "min",
  "max",
  "regExp",
  "height",
  "widget",
  "object",
  "lovIcon",
  "lovTable",
  "lovColumn",
  "list",
  "schema",
  "help",
];

// - false is the default for these, so it is not stored
const keepFalse = new Set(["active"]);
const numberProps = new Set([
  "position",
  "minLength",
  "maxLength",
  "min",
  "max",
  "height",
  "cardMaxLength",
]);

export const modelLabel = (m?: Model) =>
  m ? m.label || m.title || m.id : null;

// - models that can be edited as records (not the Designer models)
export const userModels = (all: StoredModel[]) =>
  all.filter((m) => !m.dataSource);

// - text of a value of a lov field w/ an inline list
const listText = (meta: Model, fid: string, value: unknown) => {
  const list = meta.fieldsH?.[fid]?.list as
    { id: unknown; text: string }[] | undefined;
  return list?.find((i) => i.id === value)?.text ?? null;
};

// - adds the "_txt" columns of the lov fields (same shape as the SQL tables)
export function withLovText(rec: Rec, meta: Model, all: StoredModel[]): Rec {
  meta.fields.forEach((f) => {
    if (f.type !== "lov") return;
    const v = rec[f.id];
    if (v === null || v === undefined) {
      rec[f.id + "_txt"] = null;
    } else if (f.object === "object") {
      rec[f.id + "_txt"] = modelLabel(all.find((m) => m.id === v));
    } else {
      rec[f.id + "_txt"] = listText(meta, f.id, v);
    }
  });
  return rec;
}

export function toObjectRecord(
  m: StoredModel,
  meta: Model,
  all: StoredModel[],
): Rec {
  const rec: Rec = { id: m.id };
  const src = m as unknown as Rec;
  objectProps.forEach((p) => (rec[p] = src[p] ?? null));
  rec.label = m.label || m.title || null;
  rec.nbFields = m.fields?.length || 0;
  rec.version = m._version ?? null;
  rec.json = `/designer/${m.id}`;
  return withLovText(rec, meta, all);
}

// - record of a "json" model: the whole model in one JSON field
export function toJsonRecord(
  m: StoredModel,
  meta: Model,
  all: StoredModel[],
): Rec {
  const rec: Rec = {
    id: m.id,
    label: m.label || m.title || null,
    nbFields: m.fields?.length || 0,
    version: m._version ?? null,
    model: stripMeta(m),
  };
  return withLovText(rec, meta, all);
}

// - the model of the payload of a "json" record (an object or JSON text)
export function modelOfBody(body: Rec): Model {
  let m = body.model;
  if (typeof m === "string") {
    try {
      m = JSON.parse(m);
    } catch {
      throw new ModelError("The JSON of the model is not valid.");
    }
  }
  if (!m || typeof m !== "object" || Array.isArray(m)) {
    throw new ModelError("The model must be a JSON object.");
  }
  return m as Model;
}

export const fieldRecordId = (modelId: string, fieldId: string) =>
  `${modelId}.${fieldId}`;

export function splitFieldRecordId(id: string): [string, string] | null {
  const dot = id.indexOf(".");
  return dot > 0 && dot < id.length - 1
    ? [id.slice(0, dot), id.slice(dot + 1)]
    : null;
}

export function toFieldRecord(
  m: StoredModel,
  f: Field,
  idx: number,
  meta: Model,
  all: StoredModel[],
): Rec {
  const src = f as unknown as Rec;
  const rec: Rec = {
    id: fieldRecordId(m.id, f.id),
    model: m.id,
    fid: f.id,
    position: idx + 1,
  };
  fieldProps.forEach((p) => (rec[p] = src[p] ?? null));
  // - width: in the layout of the model (not a property of the field)
  rec.width = layoutWidth(m, f.id) ?? null;
  return withLovText(rec, meta, all);
}

// - writes the values of the payload into a field (and its width into the
//   layout of the model)
export function applyFieldPatch(m: Model, f: Field, body: Rec) {
  applyPatch(f as unknown as Rec, body, fieldProps);
  if ("width" in body) setLayoutWidth(m, f.id, body.width);
  return f;
}

export const fieldRecords = (m: StoredModel, meta: Model, all: StoredModel[]) =>
  (m.fields || []).map((f, idx) => toFieldRecord(m, f, idx, meta, all));

// - writes the values of the payload into a model or a field (null, "" and
// - false remove the property, the defaults are not stored)
export function applyPatch(target: Rec, body: Rec, props: string[]) {
  props.forEach((p) => {
    if (!(p in body)) return;
    let v = body[p];
    if (numberProps.has(p) && typeof v === "string" && v.trim() !== "") {
      v = Number(v);
    }
    if (
      v === null ||
      v === undefined ||
      v === "" ||
      (v === false && !keepFalse.has(p))
    ) {
      delete target[p];
    } else {
      target[p] = v;
    }
  });
  return target;
}

// - new model w/ a first field (a model needs at least one)
export function newModel(body: Rec): Model {
  const m = { id: body.id, fields: [] as Field[] } as unknown as Rec;
  applyPatch(m, body, objectProps);
  if (!m.titleField) m.titleField = "name";
  (m.fields as Field[]).push({
    id: "name",
    label: "Name",
    type: "text",
    required: true,
    inMany: true,
    inSearch: true,
  } as Field);
  return m as unknown as Model;
}

// - renames a field in the places that refer to it by id
export function renameFieldRefs(m: Model, from: string, to: string) {
  if (m.titleField === from) m.titleField = to;
  renameLayoutField(m, from, to);
}

export function removeFieldRefs(m: Model, fid: string) {
  removeLayoutField(m, fid);
}

// #endregion
// #region ----- Query: filters, search, order, pages -------------------------

const str = (v: unknown) =>
  (v === null || v === undefined ? "" : String(v)).toLowerCase();
const isEmpty = (v: unknown) => v === null || v === undefined || v === "";

// - same query string as the list end-point (ex: "type=eq.lov&order=label.desc")
export function queryRecords(
  records: Rec[],
  meta: Model,
  query: Record<string, string | undefined>,
): { rows: Rec[]; total: number; totalAll?: number } {
  let rows = records;
  let filtered = false;
  for (const key in query) {
    const qv = query[key];
    if (!qv || !(key === "id" || meta.fieldsH?.[key])) continue;
    const dot = qv.indexOf(".");
    const op = dot > -1 ? qv.slice(0, dot) : qv;
    const val = dot > -1 ? qv.slice(dot + 1) : "";
    const lv = val.toLowerCase();
    const test: ((v: unknown) => boolean) | null =
      op === "eq"
        ? (v) => (val === "null" ? isEmpty(v) : str(v) === lv)
        : op === "ne"
          ? (v) => (val === "null" ? !isEmpty(v) : str(v) !== lv)
          : op === "ct"
            ? (v) => str(v).includes(lv)
            : op === "nct"
              ? (v) => !str(v).includes(lv)
              : op === "sw"
                ? (v) => str(v).startsWith(lv)
                : op === "fw"
                  ? (v) => str(v).endsWith(lv)
                  : op === "in"
                    ? (v) => lv.split(",").includes(str(v))
                    : op === "gt"
                      ? (v) => Number(v) > Number(val)
                      : op === "lt"
                        ? (v) => Number(v) < Number(val)
                        : op === "gte"
                          ? (v) => Number(v) >= Number(val)
                          : op === "lte"
                            ? (v) => Number(v) <= Number(val)
                            : op === "1"
                              ? (v) => v === true
                              : op === "0"
                                ? (v) => !v
                                : op === "null"
                                  ? isEmpty
                                  : op === "nn"
                                    ? (v) => !isEmpty(v)
                                    : null;
    if (test) {
      rows = rows.filter((r) => test(r[key]));
      filtered = true;
    }
  }
  if (query.search) {
    const s = query.search.toLowerCase();
    const fids = meta.searchFields?.length ? meta.searchFields : ["id"];
    rows = rows.filter((r) => fids.some((fid) => str(r[fid]).includes(s)));
    filtered = true;
  }
  const order = query.order || "";
  if (order) {
    const keys = order.split(",").map((o) => {
      const [fid, dir] = o.split(".");
      return { fid, desc: dir === "desc" };
    });
    rows = [...rows].sort((a, b) => {
      for (const { fid, desc } of keys) {
        const va = a[fid],
          vb = b[fid];
        const c =
          typeof va === "number" && typeof vb === "number"
            ? va - vb
            : str(va).localeCompare(str(vb));
        if (c) return desc ? -c : c;
      }
      return 0;
    });
  }
  const pageSize = pageSizeParam(query.pageSize);
  const offset = pageParam(query.page) * pageSize;
  return {
    rows: rows.slice(offset, offset + pageSize),
    total: rows.length,
    ...(filtered ? { totalAll: records.length } : {}),
  };
}

// #endregion
