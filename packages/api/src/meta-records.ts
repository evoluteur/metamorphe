/*!
 * @metamorphe/api :: meta-records.ts
 * End-points of the records of the Designer models (their records are the
 * models): mapping and queries in core/meta-records.ts, saving in
 * core/model-store.ts.
 *
 * (c) 2026 Olivier Giulieri
 */

import type { NextFunction, Request, Response } from "express";
import { getModel } from "@metamorphe/core/model-manager";
import store, { ModelError } from "@metamorphe/core/model-store";
import { viewerOf, type Viewer } from "@metamorphe/core/visibility";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import type { Field, Model } from "@metamorphe/core/types";
import {
  applyPatch,
  applyFieldPatch,
  fieldRecordId,
  fieldRecords,
  modelOfBody,
  newModel,
  objectProps,
  queryRecords,
  removeFieldRefs,
  renameFieldRefs,
  splitFieldRecordId,
  toFieldRecord,
  toJsonRecord,
  toObjectRecord,
  userModels,
  withLovText,
  modelLabel,
  stripMeta,
  type Rec,
  type StoredModel,
} from "@metamorphe/core/meta-records";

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
      err.invalids
        ? { error: err.message, invalids: err.invalids }
        : { error: err.message },
    );
  }
  logger.logError(err);
  return badRequest(res, err instanceof Error ? err.message : String(err), 500);
}

// - the models the user can see
const loadModels = async (v: Viewer) =>
  (await store.listModels(v)) as StoredModel[];

async function allRecords(meta: Model, v: Viewer): Promise<Rec[]> {
  const all = await loadModels(v);
  const ms = userModels(all);
  if (meta.dataSource === "json")
    return ms.map((m) => toJsonRecord(m, meta, all));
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
    return res.json(
      queryRecords(await allRecords(meta, viewerOf(req)), meta, query),
    );
  } catch (err) {
    return sendError(res, err);
  }
};

// - GET :entity/details?ids=a,b,c (ex: the Compare view): records in the
// - order of the ids (ids not found are skipped)
export const getSome = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("GET SOME (designer)", req);
  const ids = String(req.query.ids || "")
    .split(",")
    .filter(Boolean);
  try {
    const recs = new Map(
      (await allRecords(meta, viewerOf(req))).map(
        (r) => [String(r.id), r] as const,
      ),
    );
    return res.json(ids.map((id) => recs.get(id)).filter(Boolean));
  } catch (err) {
    return sendError(res, err);
  }
};

// - GET :entity/:id
export const getOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("GET ONE (designer)", req);
  const id = req.params.id as string;
  try {
    const all = await loadModels(viewerOf(req));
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
export const getCollection = async (
  req: Request,
  res: Response,
  meta: Model,
) => {
  logger.logReq("GET COLLEC (designer)", req);
  const id = req.query.id as string;
  if (meta.dataSource !== "models" || req.params.collec !== "object_fields") {
    return badRequest(res, `Invalid collection "${req.params.collec}".`);
  }
  try {
    const all = await loadModels(viewerOf(req));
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
    const items = userModels(await loadModels(viewerOf(req)))
      .map((m) => ({ id: m.id, text: modelLabel(m) as string }))
      .filter((i) => !search || i.text.toLowerCase().includes(search))
      .sort((a, b) => a.text.localeCompare(b.text));
    return res.json(items);
  } catch (err) {
    return sendError(res, err);
  }
};

async function findModel(id: string, v: Viewer): Promise<StoredModel> {
  const m = (await store.getStoredModel(id, v)) as StoredModel | null;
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
  opts: { create?: boolean; version?: number; viewer: Viewer },
  recordOf: (saved: StoredModel, all: StoredModel[]) => Rec | undefined,
  status = 200,
) {
  const r = await store.saveModel(model, {
    create: opts.create,
    id: opts.create ? undefined : model.id,
    version: opts.version,
    viewer: opts.viewer,
  });
  const all = await loadModels(opts.viewer);
  const saved = { ...r.model, _version: r.version } as StoredModel;
  return res.status(status).json(recordOf(saved, all) || null);
}

// - POST :entity
export const insertOne = async (req: Request, res: Response, meta: Model) => {
  logger.logReq("INSERT ONE (designer)", req);
  const body = (req.body || {}) as Rec;
  try {
    if (meta.dataSource === "json") {
      return await saveAndAnswer(
        res,
        meta,
        modelOfBody(body),
        { create: true, viewer: viewerOf(req) },
        (m, all) => toJsonRecord(m, meta, all),
        201,
      );
    }
    if (meta.dataSource === "models") {
      if (!body.id) throw new ModelError("The object id is required.");
      return await saveAndAnswer(
        res,
        meta,
        newModel(body),
        { create: true, viewer: viewerOf(req) },
        (m, all) => toObjectRecord(m, meta, all),
        201,
      );
    }
    if (!body.model)
      throw new ModelError("The object of the field is required.");
    if (!body.fid) throw new ModelError("The field id is required.");
    const stored = await findModel(String(body.model), viewerOf(req));
    const m = stripMeta(stored);
    if (m.fields.some((f) => f.id === body.fid)) {
      throw new ModelError(
        `Field "${body.fid}" already exists in "${m.id}".`,
        409,
      );
    }
    const f = { id: body.fid } as unknown as Field;
    m.fields.push(f);
    applyFieldPatch(m, f, body);
    return await saveAndAnswer(
      res,
      meta,
      m,
      { version: stored._version, viewer: viewerOf(req) },
      (sm, all) => {
        const idx = sm.fields.findIndex((x) => x.id === f.id);
        return toFieldRecord(sm, sm.fields[idx], idx, meta, all);
      },
      201,
    );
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
      const stored = await findModel(id, viewerOf(req));
      const m = modelOfBody(body);
      if (m.id !== id) {
        throw new ModelError(`The id of an object can't be changed ("${id}").`);
      }
      return await saveAndAnswer(
        res,
        meta,
        m,
        { version: stored._version, viewer: viewerOf(req) },
        (sm, all) => toJsonRecord(sm, meta, all),
      );
    }
    if (meta.dataSource === "models") {
      if (body.id && body.id !== id) {
        throw new ModelError(`The id of an object can't be changed ("${id}").`);
      }
      const stored = await findModel(id, viewerOf(req));
      const m = stripMeta(stored);
      applyPatch(m as unknown as Rec, body, objectProps);
      if ("label" in body && m.title) m.title = m.label;
      return await saveAndAnswer(
        res,
        meta,
        m,
        { version: stored._version, viewer: viewerOf(req) },
        (sm, all) => toObjectRecord(sm, meta, all),
      );
    }
    const ids = splitFieldRecordId(id);
    if (!ids) throw new ModelError(`Field not found: "${id}".`, 404);
    if (body.model && body.model !== ids[0]) {
      throw new ModelError("A field can't be moved to another object.");
    }
    const stored = await findModel(ids[0], viewerOf(req));
    const m = stripMeta(stored);
    const f = m.fields.find((x) => x.id === ids[1]);
    if (!f) throw new ModelError(`Field not found: "${id}".`, 404);
    applyFieldPatch(m, f, body);
    const newId = body.fid ? String(body.fid) : f.id;
    if (newId !== f.id) {
      if (m.fields.some((x) => x.id === newId)) {
        throw new ModelError(
          `Field "${newId}" already exists in "${m.id}".`,
          409,
        );
      }
      // - the column stays the same: the API name changes, not the data
      if (!f.column) f.column = f.id;
      renameFieldRefs(m, f.id, newId);
      f.id = newId;
    }
    return await saveAndAnswer(
      res,
      meta,
      m,
      { version: stored._version, viewer: viewerOf(req) },
      (sm, all) => {
        const idx = sm.fields.findIndex((x) => x.id === newId);
        return toFieldRecord(sm, sm.fields[idx], idx, meta, all);
      },
    );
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
      await findModel(id, viewerOf(req));
      return res.json(await store.deleteModel(id, viewerOf(req)));
    }
    const ids = splitFieldRecordId(id);
    if (!ids) throw new ModelError(`Field not found: "${id}".`, 404);
    const stored = await findModel(ids[0], viewerOf(req));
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
    await store.saveModel(m, {
      id: m.id,
      version: stored._version,
      viewer: viewerOf(req),
    });
    return res.json({ id });
  } catch (err) {
    return sendError(res, err);
  }
};

// #endregion

export default {
  ifMeta,
  getMany,
  getSome,
  getOne,
  getCollection,
  lov,
  insertOne,
  updateOne,
  deleteOne,
};
