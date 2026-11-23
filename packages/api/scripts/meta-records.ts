/*!
 * metamorphe api :: meta-records.ts
 * Records of the Designer models: their records are the models themselves.
 *  - dataSource "models": one record per model ("object"), id = model id
 *  - dataSource "fields": one record per field ("field"), id = "{model}.{field}"
 * Reads come from the stored models (table "evol_model"), writes go through
 * the model store: validation, table changes, history and hot reload.
 *
 * (c) 2026 Olivier Giulieri
 */

import type { NextFunction, Request, Response } from "express";
import { getModel } from "@metamorphe/core/model-manager";
import store, { ModelError } from "./utils/model-store.ts";
import { pageParam, pageSizeParam } from "@metamorphe/core/sql-select";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import type { Field, Model } from "@metamorphe/core/types";

export type StoredModel = Model & { _version?: number; _updatedAt?: unknown };
export type Rec = Record<string, unknown>;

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
  "noCharts",
  "noStats",
  "softDelete",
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
  "required",
  "readOnly",
  "inMany",
  "inSearch",
  "unique",
  "isArray",
  "pii",
  "minLength",
  "maxLength",
  "min",
  "max",
  "regExp",
  "width",
  "height",
  "object",
  "lovIcon",
  "lovTable",
  "lovColumn",
  "list",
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
  "width",
  "height",
]);

const modelLabel = (m?: Model) => (m ? m.label || m.title || m.id : null);

// - models that can be edited as records (not the Designer models)
export const userModels = (all: StoredModel[]) =>
  all.filter((m) => !m.dataSource);

// - text of a value of a lov field w/ an inline list
const listText = (meta: Model, fid: string, value: unknown) => {
  const list = meta.fieldsH?.[fid]?.list as
    | { id: unknown; text: string }[]
    | undefined;
  return list?.find((i) => i.id === value)?.text ?? null;
};

// - adds the "_txt" columns of the lov fields (same shape as the SQL tables)
function withLovText(rec: Rec, meta: Model, all: StoredModel[]): Rec {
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

export function toObjectRecord(m: StoredModel, meta: Model, all: StoredModel[]): Rec {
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
export function toJsonRecord(m: StoredModel, meta: Model, all: StoredModel[]): Rec {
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
  return withLovText(rec, meta, all);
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
    if (v === null || v === undefined || v === "" || (v === false && !keepFalse.has(p))) {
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
function renameFieldRefs(m: Model, from: string, to: string) {
  if (m.titleField === from) m.titleField = to;
  (m.groups as { fields?: string[] }[] | undefined)?.forEach((g) => {
    if (Array.isArray(g.fields)) {
      g.fields = g.fields.map((fid) => (fid === from ? to : fid));
    }
  });
}

function removeFieldRefs(m: Model, fid: string) {
  (m.groups as { fields?: string[] }[] | undefined)?.forEach((g) => {
    if (Array.isArray(g.fields)) {
      g.fields = g.fields.filter((id) => id !== fid);
    }
  });
}

// #endregion
// #region ----- Query: filters, search, order, pages -------------------------

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v)).toLowerCase();
const isEmpty = (v: unknown) => v === null || v === undefined || v === "";

// - same query string as the list end-point (ex: "type=eq.lov&order=label.desc")
export function queryRecords(
  records: Rec[],
  meta: Model,
  query: Record<string, string | undefined>,
): Rec[] {
  let rows = records;
  for (const key in query) {
    const qv = query[key];
    if (!qv || !(key === "id" || meta.fieldsH?.[key])) continue;
    const dot = qv.indexOf(".");
    const op = dot > -1 ? qv.slice(0, dot) : qv;
    const val = dot > -1 ? qv.slice(dot + 1) : "";
    const lv = val.toLowerCase();
    const test: ((v: unknown) => boolean) | null =
      op === "eq" ? (v) => (val === "null" ? isEmpty(v) : str(v) === lv)
      : op === "ne" ? (v) => (val === "null" ? !isEmpty(v) : str(v) !== lv)
      : op === "ct" ? (v) => str(v).includes(lv)
      : op === "nct" ? (v) => !str(v).includes(lv)
      : op === "sw" ? (v) => str(v).startsWith(lv)
      : op === "fw" ? (v) => str(v).endsWith(lv)
      : op === "in" ? (v) => lv.split(",").includes(str(v))
      : op === "gt" ? (v) => Number(v) > Number(val)
      : op === "lt" ? (v) => Number(v) < Number(val)
      : op === "gte" ? (v) => Number(v) >= Number(val)
      : op === "lte" ? (v) => Number(v) <= Number(val)
      : op === "1" ? (v) => v === true
      : op === "0" ? (v) => !v
      : op === "null" ? isEmpty
      : op === "nn" ? (v) => !isEmpty(v)
      : null;
    if (test) rows = rows.filter((r) => test(r[key]));
  }
  if (query.search) {
    const s = query.search.toLowerCase();
    const fids = meta.searchFields?.length ? meta.searchFields : ["id"];
    rows = rows.filter((r) => fids.some((fid) => str(r[fid]).includes(s)));
  }
  const order = query.order || "";
  if (order) {
    const keys = order.split(",").map((o) => {
      const [fid, dir] = o.split(".");
      return { fid, desc: dir === "desc" };
    });
    rows = [...rows].sort((a, b) => {
      for (const { fid, desc } of keys) {
        const va = a[fid], vb = b[fid];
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
  const count = rows.length;
  return rows.slice(offset, offset + pageSize).map((r) => ({ ...r, _full_count: count }));
}

// #endregion
// #region ----- End-points ----------------------------------------------------

const entityOf = (req: Request) => req.params.entity as string;

// - runs the handler for the Designer models, other models go on to the next route
export const ifMeta =
  (handler: (req: Request, res: Response, meta: Model) => unknown) =>
  (req: Request, res: Response, next: NextFunction) => {
    const meta = getModel(entityOf(req));
    return meta?.dataSource ? handler(req, res, meta) : next();
  };

function sendError(res: Response, err: unknown) {
  if (err instanceof ModelError) {
    logger.logError(err.message);
    res.status(err.status);
    return res.json(
      err.invalids ? { error: err.message, invalids: err.invalids } : { error: err.message },
    );
  }
  logger.logError(err);
  return badRequest(res, err instanceof Error ? err.message : String(err), 500);
}

const loadModels = async () => (await store.listModels()) as StoredModel[];

const stripMeta = (m: StoredModel): Model => {
  const { _version: _v, _updatedAt: _u, ...model } = m;
  return structuredClone(model) as Model;
};

async function allRecords(meta: Model): Promise<Rec[]> {
  const all = await loadModels();
  const ms = userModels(all);
  if (meta.dataSource === "json") return ms.map((m) => toJsonRecord(m, meta, all));
  return meta.dataSource === "models"
    ? ms.map((m) => toObjectRecord(m, meta, all))
    : ms.flatMap((m) => fieldRecords(m, meta, all));
}

// - GET :entity
export const getMany = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("GET MANY (designer)", req);
  if (req.query.format === "csv") {
    return badRequest(res, "CSV export is not available for this object.");
  }
  try {
    const query = { ...(req.query as Record<string, string | undefined>) };
    if (!query.order) {
      query.order = meta.dataSource === "fields" ? "model,position" : "label";
    }
    return res.json(queryRecords(await allRecords(meta), meta, query));
  } catch (err) {
    return sendError(res, err);
  }
};

// - GET :entity/:id
export const getOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("GET ONE (designer)", req);
  const id = req.params.id as string;
  try {
    const all = await loadModels();
    const ms = userModels(all);
    if (meta.dataSource === "json") {
      const m = ms.find((x) => x.id === id);
      if (!m) return badRequest(res, `Object not found: "${id}".`, 404);
      return res.json(toJsonRecord(m, meta, all));
    }
    if (meta.dataSource === "models") {
      const m = ms.find((x) => x.id === id);
      if (!m) return badRequest(res, `Object not found: "${id}".`, 404);
      const rec = toObjectRecord(m, meta, all);
      if (!req.query.shallow) {
        const fieldMeta = getModel("field");
        rec.collections = {
          object_fields: fieldMeta ? fieldRecords(m, fieldMeta, all) : [],
        };
      }
      return res.json(rec);
    }
    const ids = splitFieldRecordId(id);
    const m = ids && ms.find((x) => x.id === ids[0]);
    const idx = m ? m.fields.findIndex((f) => f.id === ids![1]) : -1;
    if (!m || idx < 0) return badRequest(res, `Field not found: "${id}".`, 404);
    return res.json(toFieldRecord(m, m.fields[idx], idx, meta, all));
  } catch (err) {
    return sendError(res, err);
  }
};

// - GET :entity/collec/:collec?id=
export const getCollection = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("GET COLLEC (designer)", req);
  const id = req.query.id as string;
  if (meta.dataSource !== "models" || req.params.collec !== "object_fields") {
    return badRequest(res, `Invalid collection "${req.params.collec}".`);
  }
  try {
    const all = await loadModels();
    const m = userModels(all).find((x) => x.id === id);
    const fieldMeta = getModel("field");
    return res.json(m && fieldMeta ? fieldRecords(m, fieldMeta, all) : []);
  } catch (err) {
    return sendError(res, err);
  }
};

// - GET :entity/lov/:field (the objects, for the fields linking to "object")
export const lov = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("LOV (designer)", req);
  const fid = req.params.field as string;
  const f = meta.fieldsH?.[fid];
  if (!(fid === meta.id || f?.object === "object")) {
    return badRequest(res, `Invalid field "${fid}".`);
  }
  try {
    const search = ((req.query.search as string) || "").toLowerCase();
    const items = userModels(await loadModels())
      .map((m) => ({ id: m.id, text: modelLabel(m) as string }))
      .filter((i) => !search || i.text.toLowerCase().includes(search))
      .sort((a, b) => a.text.localeCompare(b.text));
    return res.json(items);
  } catch (err) {
    return sendError(res, err);
  }
};

async function findModel(id: string): Promise<StoredModel> {
  const m = (await store.getStoredModel(id)) as StoredModel | null;
  if (!m || m.dataSource) {
    throw new ModelError(`Object not found: "${id}".`, 404);
  }
  return m;
}

// - saves a changed model and answers w/ the record
async function saveAndAnswer(
  res: Response,
  meta: Model,
  model: Model,
  opts: { create?: boolean; version?: number },
  recordOf: (saved: StoredModel, all: StoredModel[]) => Rec | undefined,
  status = 200,
) {
  const r = await store.saveModel(model, {
    create: opts.create,
    id: opts.create ? undefined : model.id,
    version: opts.version,
  });
  const all = await loadModels();
  const saved = { ...r.model, _version: r.version } as StoredModel;
  return res.status(status).json(recordOf(saved, all) || null);
}

// - POST :entity
export const insertOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("INSERT ONE (designer)", req);
  const body = (req.body || {}) as Rec;
  try {
    if (meta.dataSource === "json") {
      return await saveAndAnswer(res, meta, modelOfBody(body), { create: true }, (m, all) =>
        toJsonRecord(m, meta, all), 201);
    }
    if (meta.dataSource === "models") {
      if (!body.id) throw new ModelError("The object id is required.");
      return await saveAndAnswer(res, meta, newModel(body), { create: true }, (m, all) =>
        toObjectRecord(m, meta, all), 201);
    }
    if (!body.model) throw new ModelError("The object of the field is required.");
    if (!body.fid) throw new ModelError("The field id is required.");
    const stored = await findModel(String(body.model));
    const m = stripMeta(stored);
    if (m.fields.some((f) => f.id === body.fid)) {
      throw new ModelError(`Field "${body.fid}" already exists in "${m.id}".`, 409);
    }
    const f = applyPatch({ id: body.fid } as Rec, body, fieldProps) as unknown as Field;
    m.fields.push(f);
    return await saveAndAnswer(res, meta, m, { version: stored._version }, (sm, all) => {
      const idx = sm.fields.findIndex((x) => x.id === f.id);
      return toFieldRecord(sm, sm.fields[idx], idx, meta, all);
    }, 201);
  } catch (err) {
    return sendError(res, err);
  }
};

// - PATCH/PUT :entity/:id
export const updateOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("UPDATE ONE (designer)", req);
  const id = req.params.id as string;
  const body = (req.body || {}) as Rec;
  try {
    if (meta.dataSource === "json") {
      const stored = await findModel(id);
      const m = modelOfBody(body);
      if (m.id !== id) {
        throw new ModelError(`The id of an object can't be changed ("${id}").`);
      }
      return await saveAndAnswer(res, meta, m, { version: stored._version }, (sm, all) =>
        toJsonRecord(sm, meta, all));
    }
    if (meta.dataSource === "models") {
      if (body.id && body.id !== id) {
        throw new ModelError(`The id of an object can't be changed ("${id}").`);
      }
      const stored = await findModel(id);
      const m = stripMeta(stored);
      applyPatch(m as unknown as Rec, body, objectProps);
      if ("label" in body && m.title) m.title = m.label;
      return await saveAndAnswer(res, meta, m, { version: stored._version }, (sm, all) =>
        toObjectRecord(sm, meta, all));
    }
    const ids = splitFieldRecordId(id);
    if (!ids) throw new ModelError(`Field not found: "${id}".`, 404);
    if (body.model && body.model !== ids[0]) {
      throw new ModelError("A field can't be moved to another object.");
    }
    const stored = await findModel(ids[0]);
    const m = stripMeta(stored);
    const f = m.fields.find((x) => x.id === ids[1]);
    if (!f) throw new ModelError(`Field not found: "${id}".`, 404);
    applyPatch(f as unknown as Rec, body, fieldProps);
    const newId = body.fid ? String(body.fid) : f.id;
    if (newId !== f.id) {
      if (m.fields.some((x) => x.id === newId)) {
        throw new ModelError(`Field "${newId}" already exists in "${m.id}".`, 409);
      }
      // - the column stays the same: the API name changes, not the data
      if (!f.column) f.column = f.id;
      renameFieldRefs(m, f.id, newId);
      f.id = newId;
    }
    return await saveAndAnswer(res, meta, m, { version: stored._version }, (sm, all) => {
      const idx = sm.fields.findIndex((x) => x.id === newId);
      return toFieldRecord(sm, sm.fields[idx], idx, meta, all);
    });
  } catch (err) {
    return sendError(res, err);
  }
};

// - DELETE :entity/:id (the table and its columns are kept)
export const deleteOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("DELETE ONE (designer)", req);
  const id = req.params.id as string;
  try {
    if (meta.dataSource === "models" || meta.dataSource === "json") {
      await findModel(id);
      return res.json(await store.deleteModel(id));
    }
    const ids = splitFieldRecordId(id);
    if (!ids) throw new ModelError(`Field not found: "${id}".`, 404);
    const stored = await findModel(ids[0]);
    const m = stripMeta(stored);
    if (!m.fields.some((f) => f.id === ids[1])) {
      throw new ModelError(`Field not found: "${id}".`, 404);
    }
    if (m.titleField === ids[1]) {
      throw new ModelError(
        `Field "${ids[1]}" is the title field of "${m.id}": choose another title field first.`,
      );
    }
    m.fields = m.fields.filter((f) => f.id !== ids[1]);
    removeFieldRefs(m, ids[1]);
    await store.saveModel(m, { id: m.id, version: stored._version });
    return res.json({ id });
  } catch (err) {
    return sendError(res, err);
  }
};

// #endregion

export default {
  ifMeta,
  getMany,
  getOne,
  getCollection,
  lov,
  insertOne,
  updateOne,
  deleteOne,
};
