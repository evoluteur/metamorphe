/*!
 * metamorphe api :: favorites.ts
 * Favorites: each user flags records of any object as favorite, in the
 * shared table "evol_favorite" (model "favorite").
 *
 *   GET    /:entity/:id/favorite   is the record a favorite of the user?
 *   POST   /:entity/:id/favorite   add it to the favorites of the user
 *   DELETE /:entity/:id/favorite   remove it
 *
 * All answer { favorite: true | false }. Whoever can see a record can make
 * it a favorite (viewers included, logged-in). The favorites of a user are
 * private: listing the model "favorite" ("/favorite") gives "my favorites".
 * The table is created by evolutility-models (model "favorite").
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
import { anonymizeText } from "@metamorphe/core/pii";
import type { Model } from "@metamorphe/core/types";

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_FAVORITE = `${schema}.evol_favorite`;

// #region ----- SQL -------------------------------------------------

// - the record (if visible to the viewer, and not deleted) w/ its title
export function sqlRecordTitle(m: Model, id: string, viewer?: Viewer) {
  const params: unknown[] = [id];
  const titleF = m.titleField ? m.fieldsH?.[m.titleField] : undefined;
  const title =
    titleF && !titleF.isArray ? `t1."${titleF.column}"::text` : "null";
  let sql = `SELECT t1.${m.pKey} AS id, ${title} AS title FROM ${m.schemaTable} AS t1 WHERE t1.${m.pKey}=$1`;
  const vis = sqlVisibility(viewer, params);
  if (vis) sql += " AND " + vis;
  const del = sqlNotDeleted(m);
  if (del) sql += " AND " + del;
  return { sql: sql + " LIMIT 1;", params };
}

export function sqlIsFavorite(entity: string, id: string, userId: number | null) {
  return {
    sql:
      `SELECT id FROM ${T_FAVORITE}` +
      ` WHERE entity=$1 AND record_id=$2 AND created_by IS NOT DISTINCT FROM $3 LIMIT 1;`,
    params: [entity, id, userId],
  };
}

// - once per user and record
export function sqlAddFavorite(
  entity: string,
  id: string,
  title: string | null,
  userId: number | null,
) {
  return {
    sql:
      `INSERT INTO ${T_FAVORITE}(entity, record_id, title, created_by)` +
      ` SELECT $1, $2, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM ${T_FAVORITE}` +
      ` WHERE entity=$1 AND record_id=$2 AND created_by IS NOT DISTINCT FROM $4);`,
    params: [entity, id, title, userId],
  };
}

export function sqlRemoveFavorite(
  entity: string,
  id: string,
  userId: number | null,
) {
  return {
    sql:
      `DELETE FROM ${T_FAVORITE}` +
      ` WHERE entity=$1 AND record_id=$2 AND created_by IS NOT DISTINCT FROM $3;`,
    params: [entity, id, userId],
  };
}

// - favorites of deleted records (all users)
export function sqlDeleteRecordFavorites(
  entity: string,
  ids: (string | number)[],
) {
  return {
    sql: `DELETE FROM ${T_FAVORITE} WHERE entity=$1 AND record_id = ANY($2::integer[]);`,
    params: [entity, ids.map(Number)],
  };
}
// #endregion

// #region ----- Helpers ---------------------------------------------

const isMissingTable = (err: unknown) =>
  (err as { code?: string })?.code === "42P01";

const idOk = (id: string) => /^\d+$/.test(id) && parseInt(id, 10) > 0;

// - the record (if the viewer can see it) w/ its title, or an error answer
async function findRecord(req: Request, res: Response) {
  const entity = req.params.entity as string;
  const id = req.params.id as string;
  const m = getModel(entity);
  if (!m || m.dataSource) {
    badRequest(res, `Unknown object: "${entity}".`, 404);
    return null;
  }
  if (!idOk(id)) {
    badRequest(res, `Invalid id: "${id}".`, 400);
    return null;
  }
  const { sql, params } = sqlRecordTitle(m, id, viewerOf(req));
  const found = await db.conn.oneOrNone<{ title: string | null }>(sql, params);
  if (!found) {
    badRequest(res, "Record not found (or not allowed).", 404);
    return null;
  }
  // - the title is personal information (pii): anonymized
  const titleF = m.titleField ? m.fieldsH?.[m.titleField] : undefined;
  let title = found.title;
  if (title && titleF?.pii) title = anonymizeText(title);
  return { entity, id, title: title ? title.slice(0, 255) : null };
}

const fail = (res: Response, err: unknown) => {
  logger.logError(err);
  if (isMissingTable(err)) {
    return badRequest(res, "Favorites are not set up (table evol_favorite).", 404);
  }
  return badRequest(res, "Database error: " + (err as Error).message, 500);
};

const loginNeeded = (req: Request) =>
  config.auth?.enabled !== false && !req.user;

const userId = (req: Request) => req.user?.id ?? null;
// #endregion

// #region ----- End-points ------------------------------------------

export async function getFavorite(req: Request, res: Response) {
  logger.logReq("GET FAVORITE", req);
  if (loginNeeded(req)) {
    return res.json({ favorite: false });
  }
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlIsFavorite(rec.entity, rec.id, userId(req));
    const row = await db.conn.oneOrNone(q.sql, q.params);
    return res.json({ favorite: !!row });
  } catch (err) {
    return fail(res, err);
  }
}

export async function addFavorite(req: Request, res: Response) {
  logger.logReq("ADD FAVORITE", req);
  if (loginNeeded(req)) {
    return badRequest(res, "Login required.", 401);
  }
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlAddFavorite(rec.entity, rec.id, rec.title, userId(req));
    await db.conn.none(q.sql, q.params);
    return res.json({ favorite: true });
  } catch (err) {
    return fail(res, err);
  }
}

export async function removeFavorite(req: Request, res: Response) {
  logger.logReq("REMOVE FAVORITE", req);
  if (loginNeeded(req)) {
    return badRequest(res, "Login required.", 401);
  }
  const entity = req.params.entity as string;
  const id = req.params.id as string;
  if (!idOk(id)) {
    return badRequest(res, `Invalid id: "${id}".`, 400);
  }
  try {
    // - no need to see the record to remove it from one's favorites
    const q = sqlRemoveFavorite(entity, id, userId(req));
    await db.conn.none(q.sql, q.params);
    return res.json({ favorite: false });
  } catch (err) {
    return fail(res, err);
  }
}

// - when records are deleted: their favorites go too (errors ignored: the
// - table may not exist)
export function deleteRecordFavorites(
  entity: string,
  ids: (string | number)[],
): void {
  if (!ids.length) return;
  const q = sqlDeleteRecordFavorites(entity, ids);
  db.conn.none(q.sql, q.params).catch((err) => {
    if (!isMissingTable(err)) logger.logError(err);
  });
}
// #endregion

export default {
  getFavorite,
  addFavorite,
  removeFavorite,
  deleteRecordFavorites,
};
