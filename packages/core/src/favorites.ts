/*!
 * metamorphe core :: favorites.ts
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

import config from "./config.ts";
import { getModel } from "./model-manager.ts";
import { db } from "./db.ts";
import { CoreError } from "./errors.ts";
import type { Role } from "./roles.ts";
import logger from "./logger.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import { anonymizeText } from "./pii.ts";
import type { Model } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_FAVORITE = `${schema}.evol_favorite`;

// - a request on a record (of the API, or the MCP server)
export interface ExtraRequest {
  entity: string;
  id: string;
  cid?: string;
  body?: Record<string, unknown>;
  user?: { id: number } | null;
  role?: Role | null;
}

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
async function findRecord(req: ExtraRequest) {
  const entity = req.entity;
  const id = req.id;
  const m = getModel(entity);
  if (!m || m.dataSource) {
    throw new CoreError(`Unknown object: "${entity}".`, 404);
  }
  if (!idOk(id)) {
    throw new CoreError(`Invalid id: "${id}".`, 400);
  }
  const { sql, params } = sqlRecordTitle(m, id, viewerOf(req));
  const found = await db.conn.oneOrNone<{ title: string | null }>(sql, params);
  if (!found) {
    throw new CoreError("Record not found (or not allowed).", 404);
  }
  // - the title is personal information (pii): anonymized
  const titleF = m.titleField ? m.fieldsH?.[m.titleField] : undefined;
  let title = found.title;
  if (title && titleF?.pii) title = anonymizeText(title);
  return { entity, id, title: title ? title.slice(0, 255) : null };
}

// - error of a query: the table is missing (not set up), or a database error
const failure = (err: unknown) =>
  isMissingTable(err) ? new CoreError("Favorites are not set up (table evol_favorite).", 404) : err;

const loginNeeded = (req: ExtraRequest) =>
  config.auth?.enabled !== false && !req.user;

const userId = (req: ExtraRequest) => req.user?.id ?? null;
// #endregion

// #region ----- End-points ------------------------------------------

export async function getFavorite(req: ExtraRequest) {
  if (loginNeeded(req)) {
    return { favorite: false };
  }
  try {
    const rec = await findRecord(req);
    const q = sqlIsFavorite(rec.entity, rec.id, userId(req));
    const row = await db.conn.oneOrNone(q.sql, q.params);
    return { favorite: !!row };
  } catch (err) {
    throw failure(err);
  }
}

export async function addFavorite(req: ExtraRequest) {
  if (loginNeeded(req)) {
    throw new CoreError("Login required.", 401);
  }
  try {
    const rec = await findRecord(req);
    const q = sqlAddFavorite(rec.entity, rec.id, rec.title, userId(req));
    await db.conn.none(q.sql, q.params);
    return { favorite: true };
  } catch (err) {
    throw failure(err);
  }
}

export async function removeFavorite(req: ExtraRequest) {
  if (loginNeeded(req)) {
    throw new CoreError("Login required.", 401);
  }
  const entity = req.entity;
  const id = req.id;
  if (!idOk(id)) {
    throw new CoreError(`Invalid id: "${id}".`, 400);
  }
  try {
    // - no need to see the record to remove it from one's favorites
    const q = sqlRemoveFavorite(entity, id, userId(req));
    await db.conn.none(q.sql, q.params);
    return { favorite: false };
  } catch (err) {
    throw failure(err);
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
