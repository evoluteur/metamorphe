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

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_TAG = `${schema}.evol_tag`;

export const maxTagLength = 50;
export const maxTagsPerRecord = 50;

// #region ----- SQL -------------------------------------------------

// - is the record there (and visible to the viewer, or changeable w/ write)?
export function sqlTagRecord(
  m: Model,
  id: string,
  viewer?: Viewer,
  write = false,
) {
  const params: unknown[] = [id];
  let sql = `SELECT t1.${m.pKey} FROM ${m.schemaTable} AS t1 WHERE t1.${m.pKey}=$1`;
  const vis = sqlVisibility(viewer, params, "t1", write);
  if (vis) sql += " AND " + vis;
  const del = sqlNotDeleted(m);
  if (del) sql += " AND " + del;
  return { sql: sql + " LIMIT 1;", params };
}

export function sqlGetTags(entity: string, id: string) {
  return {
    sql: `SELECT name FROM ${T_TAG} WHERE entity=$1 AND record_id=$2 ORDER BY lower(name);`,
    params: [entity, id],
  };
}

// - once per record (not case sensitive)
export function sqlAddTag(
  entity: string,
  id: string,
  name: string,
  userId: number | null,
) {
  return {
    sql:
      `INSERT INTO ${T_TAG}(entity, record_id, name, created_by)` +
      ` SELECT $1, $2, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM ${T_TAG}` +
      ` WHERE entity=$1 AND record_id=$2 AND lower(name)=lower($3));`,
    params: [entity, id, name, userId],
  };
}

export function sqlRemoveTag(entity: string, id: string, name: string) {
  return {
    sql: `DELETE FROM ${T_TAG} WHERE entity=$1 AND record_id=$2 AND lower(name)=lower($3);`,
    params: [entity, id, name],
  };
}

// - tags of an object, w/ the number of records (that the viewer can see)
export function sqlEntityTags(m: Model, viewer?: Viewer) {
  const params: unknown[] = [m.id];
  const ws = [`tg.entity=$1`];
  const vis = sqlVisibility(viewer, params);
  if (vis) ws.push(vis);
  const del = sqlNotDeleted(m);
  if (del) ws.push(del);
  return {
    sql:
      `SELECT min(tg.name) AS name, count(*)::integer AS count FROM ${T_TAG} tg` +
      ` JOIN ${m.schemaTable} AS t1 ON t1.${m.pKey}=tg.record_id` +
      ` WHERE ${ws.join(" AND ")}` +
      ` GROUP BY lower(tg.name) ORDER BY lower(min(tg.name)) LIMIT 500;`,
    params,
  };
}

// - SQL condition for lists: records w/ the tag (the value is pushed to params)
export function sqlTagFilter(m: Model, tagName: string, params: unknown[]) {
  params.push(m.id);
  const pEntity = "$" + params.length;
  params.push(tagName);
  const pName = "$" + params.length;
  return (
    `EXISTS (SELECT 1 FROM ${T_TAG} tg WHERE tg.entity=${pEntity}` +
    ` AND tg.record_id=t1.${m.pKey} AND lower(tg.name)=lower(${pName}))`
  );
}

// - tags of deleted records
export function sqlDeleteRecordTags(entity: string, ids: (string | number)[]) {
  return {
    sql: `DELETE FROM ${T_TAG} WHERE entity=$1 AND record_id = ANY($2::integer[]);`,
    params: [entity, ids.map(Number)],
  };
}
// #endregion

// #region ----- Helpers ---------------------------------------------

// - checks a tag: returns it cleaned (trimmed, single spaces) or an error
export function checkTagName(name: unknown): { name?: string; error?: string } {
  if (typeof name !== "string" || !name.trim()) {
    return { error: "The tag can't be empty." };
  }
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length > maxTagLength) {
    return { error: `The tag is too long (${maxTagLength} characters max).` };
  }
  return { name: clean };
}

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
