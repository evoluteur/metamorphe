/*!
 * metamorphe core :: records.ts
 * One record (w/ its collections), and the records of a collection.
 * Writes are in the API for now (packages/api/scripts/crud.ts).
 *
 * (c) 2026 Olivier Giulieri
 */

import { getModel } from "./model-manager.ts";
import { systemFields } from "./dico.ts";
import sqls from "./sql-select.ts";
import { promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import config from "./config.ts";
import { anonymizeRecords } from "./pii.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import type { Role } from "./roles.ts";
import type { Model, Collection, Field } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"',
  defaultPageSize = config.pageSize || 50;

// - who asks (from a request of the API, or the MCP server)
export interface Asker {
  user?: { id: number } | null;
  role?: Role | null;
}

// #region --------  GET ONE  -------------------------------------------------------
export function SQLgetOne(id: string, m: Model, viewer?: Viewer) {
  if (!parseInt(id, 10)) {
    return null;
  }
  let sql = `SELECT t1.${m.pKey} as id, ${sqls.select(m.fields, m.collections, true)}`;

  systemFields.forEach(function (f) {
    sql += ", t1." + f.column;
  });
  // - names of the users who created and last updated the record
  if (config.wWhoIs && config.auth?.enabled !== false) {
    ["created_by", "updated_by"].forEach((col) => {
      sql += `, (SELECT coalesce(u.name, u.email) FROM ${schema}.evol_user u WHERE u.id = t1.${col}) AS ${col}_txt`;
    });
  }
  sql +=
    ` FROM ${m.schemaTable} AS t1` +
    sqls.sqlFromLOVs(m.fields, schema) +
    ` WHERE t1.${m.pKey}=$1`;
  const sqlParams: unknown[] = [id];
  // - only if the user can see it (and not deleted)
  const sqlVis = sqlVisibility(viewer, sqlParams);
  if (sqlVis) sql += " AND " + sqlVis;
  const sqlDel = sqlNotDeleted(m);
  if (sqlDel) sql += " AND " + sqlDel;
  sql += " LIMIT 1;";
  return { sql, sqlParams };
}

// - one record by id, w/ its collections (unless shallow), personal
// - information anonymized. null if not found (or not allowed).
// - sample url: http://localhost:3000/api/v1/todo/16
export async function getOne(
  req: Asker & { entity: string; id: string; shallow?: boolean },
): Promise<Record<string, unknown> | null> {
  const { id, entity } = req;
  const m = getModel(entity);
  if (!m) {
    throw new CoreError('Model not found: "' + entity + '".', 404);
  }
  const viewer = viewerOf(req);
  const query = SQLgetOne(id, m, viewer);
  if (!query) {
    throw new CoreError(`Invalid id: "${id}".`, 400);
  }
  const { sql, sqlParams } = query;
  const record = (await promiseQuery(sql, sqlParams, true)) as Record<
    string,
    unknown
  > | null;
  if (!record) {
    return null;
  }
  anonymizeRecords(m.fields, record);
  if (m.collections?.length && !req.shallow) {
    const rows = await Promise.all(
      m.collections.map((collec) => {
        const params: unknown[] = [id];
        return promiseQuery(SQLCollecOne(collec, viewer, params), params, false);
      }),
    );
    const collections: Record<string, unknown> = {};
    m.collections.forEach((collec, idx) => {
      collections[collec.id] = anonymizeRecords(
        collec.fields as Field[],
        rows[idx],
      );
    });
    record.collections = collections;
  }
  return record;
}
// #endregion

// #region --------  SUB-COLLECTIONS  -----------------------------------------------

// - helper for ORDER BY
const collecOrderBy = (collec: Collection) => {
  const firstField = collec.fields![0];
  const col = collec.orderBy
    ? collec.orderBy
    : typeof firstField === "string"
      ? firstField
      : firstField.column;
  return col + (collec.order === "desc" ? " DESC" : " ASC");
};

// - records of a collection of a record (personal information anonymized)
// - sample url: http://localhost:3000/api/v1/winecellar/collec/wine_tastings?id=1
export async function getCollection(
  req: Asker & { entity: string; collec: string; parentId: unknown },
): Promise<Record<string, unknown>[]> {
  const m = getModel(req.entity),
    collec = m && m.collecsH![req.collec];
  if (!m || !collec) {
    throw new CoreError("Bad request", 400);
  }
  const parentId = parseInt(req.parentId as string, 10);
  if (!parentId) {
    throw new CoreError("Invalid id.", 400);
  }
  const params: unknown[] = [parentId];
  const rows = (await promiseQuery(
    SQLCollecOne(collec, viewerOf(req), params),
    params,
    false,
  )) as Record<string, unknown>[];
  return anonymizeRecords(collec.fields as Field[], rows || []);
}

// - the parent id is $1 in params; the records of a linked model are
// - filtered by visibility (not those of a plain table)
export const SQLCollecOne = (
  collec: Collection,
  viewer?: Viewer,
  params: unknown[] = [],
) => {
  const sqlVis =
    collec.object && getModel(collec.object)
      ? sqlVisibility(viewer, params)
      : null;
  const sqlDel = sqlNotDeleted(collec.object);
  return (
    "SELECT t1.id, " +
    sqls.select(collec.fields as Field[], null, "t1") +
    ` FROM ${schema}."${collec.table}" AS t1` +
    sqls.sqlFromLOVs(collec.fields as Field[], schema) +
    ' WHERE t1."' +
    collec.column +
    '"=$1' +
    (sqlVis ? " AND " + sqlVis : "") +
    (sqlDel ? " AND " + sqlDel : "") +
    " ORDER BY t1." +
    collecOrderBy(collec) +
    " LIMIT " +
    defaultPageSize +
    ";"
  );
};

// #endregion

export default {
  SQLgetOne,
  SQLCollecOne,
  getOne,
  getCollection,
};
