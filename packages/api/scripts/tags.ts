/*!
 * metamorphe api :: tags.ts
 * Tags on records of any object, in the shared table "evol_tag" (model
 * "tag"): one row per tag and record.
 *
 *   GET    /:entity/tags              tags of the object w/ their number of records
 *   GET    /:entity/:id/tags          tags of the record
 *   POST   /:entity/:id/tags          add a tag { name }
 *   DELETE /:entity/:id/tags/:name    remove a tag
 *
 * The tags of a record are returned as a sorted list of names. Whoever can
 * see a record can read its tags, whoever can change it (editors) can tag
 * it. Lists are filtered by tag w/ "?_tag=name" (see list.ts).
 * The table is created by evolutility-models (model "tag").
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import config from "../config.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { db } from "./utils/query.ts";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import { sqlVisibility, viewerOf, type Viewer } from "@metamorphe/core/visibility";
import { sqlNotDeleted } from "@metamorphe/core/soft-delete";
import type { Model } from "@metamorphe/core/types";

// - SQL and checks are in core
import {
  checkTagName,
  maxTagLength,
  maxTagsPerRecord,
  sqlAddTag,
  sqlDeleteRecordTags,
  sqlEntityTags,
  sqlGetTags,
  sqlRemoveTag,
  sqlTagFilter,
  sqlTagRecord,
} from "@metamorphe/core/tags";
export {
  checkTagName,
  maxTagLength,
  maxTagsPerRecord,
  sqlAddTag,
  sqlDeleteRecordTags,
  sqlEntityTags,
  sqlGetTags,
  sqlRemoveTag,
  sqlTagFilter,
  sqlTagRecord,
};


// #region ----- Helpers ---------------------------------------------

const isMissingTable = (err: unknown) =>
  (err as { code?: string })?.code === "42P01";

const idOk = (id: string) => /^\d+$/.test(id) && parseInt(id, 10) > 0;

// - the model (w/ a table), or an error answer
function findModel(req: Request, res: Response) {
  const entity = req.params.entity as string;
  const m = getModel(entity);
  if (!m || m.dataSource) {
    badRequest(res, `Unknown object: "${entity}".`, 404);
    return null;
  }
  return m;
}

// - the record (if the viewer can see it, or change it w/ write)
async function findRecord(req: Request, res: Response, write = false) {
  const m = findModel(req, res);
  if (!m) return null;
  const id = req.params.id as string;
  if (!idOk(id)) {
    badRequest(res, `Invalid id: "${id}".`, 400);
    return null;
  }
  const { sql, params } = sqlTagRecord(m, id, viewerOf(req), write);
  const found = await db.conn.oneOrNone(sql, params);
  if (!found) {
    badRequest(res, "Record not found (or not allowed).", 404);
    return null;
  }
  return { entity: m.id, id };
}

const fail = (res: Response, err: unknown) => {
  logger.logError(err);
  if (isMissingTable(err)) {
    return badRequest(res, "Tags are not set up (table evol_tag).", 404);
  }
  return badRequest(res, "Database error: " + (err as Error).message, 500);
};

const tagsOf = async (entity: string, id: string) => {
  const q = sqlGetTags(entity, id);
  const rows = await db.conn.manyOrNone<{ name: string }>(q.sql, q.params);
  return rows.map((r) => r.name);
};
// #endregion

// #region ----- End-points ------------------------------------------

export async function getEntityTags(req: Request, res: Response) {
  logger.logReq("GET TAGS (OBJECT)", req);
  const m = findModel(req, res);
  if (!m) return;
  try {
    const q = sqlEntityTags(m, viewerOf(req));
    return res.json(await db.conn.manyOrNone(q.sql, q.params));
  } catch (err) {
    return fail(res, err);
  }
}

export async function getTags(req: Request, res: Response) {
  logger.logReq("GET TAGS", req);
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    return res.json(await tagsOf(rec.entity, rec.id));
  } catch (err) {
    return fail(res, err);
  }
}

export async function addTag(req: Request, res: Response) {
  logger.logReq("ADD TAG", req);
  const check = checkTagName(req.body?.name);
  if (check.error) {
    return badRequest(res, check.error, 400);
  }
  try {
    const rec = await findRecord(req, res, true);
    if (!rec) return;
    const tags = await tagsOf(rec.entity, rec.id);
    if (tags.length >= maxTagsPerRecord) {
      return badRequest(res, `Too many tags (${maxTagsPerRecord} max).`, 400);
    }
    const q = sqlAddTag(rec.entity, rec.id, check.name!, req.user?.id ?? null);
    await db.conn.none(q.sql, q.params);
    return res.json(await tagsOf(rec.entity, rec.id));
  } catch (err) {
    return fail(res, err);
  }
}

export async function removeTag(req: Request, res: Response) {
  logger.logReq("REMOVE TAG", req);
  const name = req.params.name as string;
  try {
    const rec = await findRecord(req, res, true);
    if (!rec) return;
    const q = sqlRemoveTag(rec.entity, rec.id, name);
    await db.conn.none(q.sql, q.params);
    return res.json(await tagsOf(rec.entity, rec.id));
  } catch (err) {
    return fail(res, err);
  }
}

// - when records are deleted: their tags go too (errors ignored: the table
// - may not exist)
export function deleteRecordTags(entity: string, ids: (string | number)[]): void {
  if (!ids.length) return;
  const q = sqlDeleteRecordTags(entity, ids);
  db.conn.none(q.sql, q.params).catch((err) => {
    if (!isMissingTable(err)) logger.logError(err);
  });
}
// #endregion

export default {
  getEntityTags,
  getTags,
  addTag,
  removeTag,
  deleteRecordTags,
};
