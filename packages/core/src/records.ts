/*!
 * @metamorphe/core :: records.ts
 * One record (w/ its collections), the records of a collection, and
 * writes: insert, update, delete (soft delete, and the comments, favorites
 * and tags of deleted records).
 */

import { getModel } from "./model-manager.ts";
import { sqlCollecLink } from "./collec-link.ts";
import { systemFields } from "./dico.ts";
import sqls from "./sql-select.ts";
import { promiseQuery } from "./db.ts";
import { CoreError, type Invalid } from "./errors.ts";
import config from "./config.ts";
import { anonymizeRecords } from "./pii.ts";
import {
  insertVisibility,
  sqlSetVisibility,
  sqlVisibility,
  viewerOf,
  withVisibility,
  type Viewer,
} from "./visibility.ts";
import { sqlNotDeleted, sqlSoftDelete } from "./soft-delete.ts";
import { sqlHiddenObjects } from "./model-access.ts";
import { deleteRecordComments } from "./comments.ts";
import { deleteRecordFavorites } from "./favorites.ts";
import { deleteRecordTags } from "./tags.ts";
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
// - SELECT and FROM of records w/ all their fields (one record, or several),
// - and extra columns (sqlMore: ", expression AS name...")
function sqlSelectFull(m: Model, sqlMore = "") {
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
  return (
    sql +
    sqlMore +
    ` FROM ${m.schemaTable} AS t1` +
    sqls.sqlFromLOVs(m.fields, schema)
  );
}

export function SQLgetOne(id: string, m: Model, viewer?: Viewer) {
  if (!parseInt(id, 10)) {
    return null;
  }
  const sql = sqlSelectFull(m) + ` WHERE t1.${m.pKey}=$1`;
  return sqlWhereOne(sql, [id], m, viewer, " LIMIT 1;");
}

// - visibility and soft delete added to a query of records
function sqlWhereOne(
  sqlStart: string,
  sqlParams: unknown[],
  m: Model,
  viewer: Viewer | undefined,
  sqlEnd: string,
) {
  let sql = sqlStart;
  // - only if the user can see it (and not deleted)
  const sqlVis = sqlVisibility(viewer, sqlParams);
  if (sqlVis) sql += " AND " + sqlVis;
  // - not about the apps the user can't see (comments, tags...)
  const sqlHid = sqlHiddenObjects(m, viewer, sqlParams);
  if (sqlHid) sql += " AND " + sqlHid;
  const sqlDel = sqlNotDeleted(m);
  if (sqlDel) sql += " AND " + sqlDel;
  sql += sqlEnd;
  return { sql, sqlParams };
}

// - most records of "getSome"
export const someMax = 100;

// - several records by id, w/ all their fields (as getOne, w/o collections
// - but w/ their number of records: "_count_{collecId}"), in the order of
// - the ids. null if no valid id.
export function SQLgetSome(ids: string[], m: Model, viewer?: Viewer) {
  const nums = [
    ...new Set(ids.map((id) => (/^\d+$/.test(id) ? parseInt(id, 10) : 0))),
  ]
    .filter((n) => n > 0)
    .slice(0, someMax);
  if (!nums.length) {
    return null;
  }
  const sqlParams: unknown[] = [nums];
  // - number of comments, and favorite of the user (as in the lists)
  let sqlMore = "";
  if (!m.dataSource) {
    sqlParams.push(m.id, viewer?.id ?? null);
    sqlMore =
      `, (SELECT count(*)::integer FROM ${schema}.evol_comment AS cm` +
      ` WHERE cm.entity=$2 AND cm.record_id=t1.${m.pKey}) AS _comment_count` +
      `, EXISTS (SELECT 1 FROM ${schema}.evol_favorite AS fv` +
      ` WHERE fv.entity=$2 AND fv.record_id=t1.${m.pKey}` +
      ` AND fv.created_by IS NOT DISTINCT FROM $3) AS _favorite`;
  }
  // - number of records of each collection (only the ones the user can see)
  m.collections?.forEach((collec) => {
    if (!collec.table || !collec.column) return;
    const sqlVisC =
      collec.object && getModel(collec.object)
        ? sqlVisibility(viewer, sqlParams, "c1")
        : null;
    const sqlDelC = sqlNotDeleted(collec.object, "c1");
    sqlMore +=
      `, (SELECT count(*)::integer FROM ${schema}."${collec.table}" AS c1` +
      ` WHERE ${sqlCollecLink(collec, "c1", "t1." + m.pKey)}` +
      (sqlVisC ? " AND " + sqlVisC : "") +
      (sqlDelC ? " AND " + sqlDelC : "") +
      `) AS "_count_${collec.id}"`;
  });
  const sql =
    sqlSelectFull(m, sqlMore) + ` WHERE t1.${m.pKey} = ANY($1::integer[])`;
  return sqlWhereOne(
    sql,
    sqlParams,
    m,
    viewer,
    ` ORDER BY array_position($1::integer[], t1.${m.pKey});`,
  );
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
        return promiseQuery(
          SQLCollecOne(collec, viewer, params),
          params,
          false,
        );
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

// - several records by id, w/ all their fields (ex: the Compare view),
// - personal information anonymized. The ones not found (or not allowed)
// - are left out.
// - sample url: http://localhost:3000/api/v1/todo/details?ids=1,4,7
export async function getSome(
  req: Asker & { entity: string; ids: string[] },
): Promise<Record<string, unknown>[]> {
  const m = getModel(req.entity);
  if (!m) {
    throw new CoreError('Model not found: "' + req.entity + '".', 404);
  }
  const query = SQLgetSome(req.ids, m, viewerOf(req));
  if (!query) {
    throw new CoreError(`Invalid ids: "${req.ids.join(",")}".`, 400);
  }
  const rows = (await promiseQuery(query.sql, query.sqlParams, false)) as
    Record<string, unknown>[] | null;
  return anonymizeRecords(m.fields, rows || []) as Record<string, unknown>[];
}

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
    " WHERE " +
    sqlCollecLink(collec, "t1", "$1") +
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

// #region --------  INSERT ONE / MANY  -----------------------------------------------

// - most records in one call of insertMany (import of a CSV, in batches)
export const insertManyMax = 1000;

// - SQL to insert a record (or its invalid fields)
export const SQLinsert = (
  m: Model,
  body: Record<string, unknown> | undefined,
  userId: number | null,
): { sql: string; values: unknown[] } | { invalids: Invalid[] } | null => {
  const pKey = m.pKey || "id",
    q = sqls.namedValues(m, body, "insert", userId);
  // - new records are private, unless another visibility is given
  if (withVisibility()) {
    q.names.push("visibility");
    q.values.push(insertVisibility(body));
  }
  if (q.invalids) {
    return { invalids: q.invalids };
  }
  if (!q.names.length) {
    return null;
  }
  const ps = q.names.map((n, idx) => "$" + (idx + 1));
  const selectId = pKey === "id" ? pKey : '"' + pKey + '" as id';
  const sql =
    "INSERT INTO " +
    m.schemaTable +
    ' ("' +
    q.names.join('","') +
    '") values(' +
    ps.join(",") +
    ") RETURNING " +
    selectId +
    ", " +
    sqls.select(m.fields, false, null, "C") +
    ";";
  return { sql, values: q.values };
};

// - insert a single record
export const insertOne = async (
  req: Asker & { entity: string; body?: Record<string, unknown> },
): Promise<Record<string, unknown> | null> => {
  const m = getModel(req.entity);
  if (!m) {
    throw new CoreError("Model not found.", 404);
  }
  const q = SQLinsert(m, req.body, req.user?.id ?? null);
  if (q && "invalids" in q) {
    throw new CoreError("Invalid record", 400, q.invalids);
  } else if (q) {
    const data = (await promiseQuery(q.sql, q.values, true)) as Record<
      string,
      unknown
    > | null;
    return anonymizeRecords(m.fields, data);
  }
  throw new CoreError("Bad request", 400);
};

export interface InsertManyResult {
  inserted: number;
  // - row: position of the record in the list (from 1)
  errors: { row: number; message: string; invalids?: Invalid[] }[];
}

// - insert several records (import of a CSV): the valid ones are inserted,
//   the others are in "errors" (one bad record doesn't stop the others)
export const insertMany = async (
  req: Asker & { entity: string; records?: unknown },
): Promise<InsertManyResult> => {
  const m = getModel(req.entity);
  if (!m) {
    throw new CoreError("Model not found.", 404);
  }
  // - Designer objects and fields: one at a time
  if (m.dataSource) {
    throw new CoreError("Bulk insert not supported for this object.", 400);
  }
  const list = req.records;
  if (!Array.isArray(list) || !list.length) {
    throw new CoreError("Bad request: no records.", 400);
  }
  if (list.length > insertManyMax) {
    throw new CoreError(
      `Too many records (at most ${insertManyMax} per request).`,
      400,
    );
  }
  const userId = req.user?.id ?? null;
  const result: InsertManyResult = { inserted: 0, errors: [] };
  for (let i = 0; i < list.length; i++) {
    const body = list[i];
    const row = i + 1;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      result.errors.push({ row, message: "Bad request" });
      continue;
    }
    const q = SQLinsert(m, body as Record<string, unknown>, userId);
    if (!q) {
      result.errors.push({ row, message: "Bad request" });
    } else if ("invalids" in q) {
      result.errors.push({
        row,
        message: "Invalid record",
        invalids: q.invalids,
      });
    } else {
      try {
        await promiseQuery(q.sql, q.values, true);
        result.inserted++;
      } catch (err) {
        result.errors.push({
          row,
          message: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }
  return result;
};

// #endregion

// #region --------  UPDATE ONE  ---------------------------------------------------

// - update a single record
export const updateOne = async (
  req: Asker & { entity: string; id: string; body?: Record<string, unknown> },
): Promise<Record<string, unknown>> => {
  const m = getModel(req.entity),
    id = req.id;
  if (!m) {
    throw new CoreError("Model not found.", 404);
  }
  const viewer = viewerOf(req);
  const q = sqls.namedValues(m, req.body, "update", req.user?.id ?? null);
  // - visibility: only changed by the owner (or admins)
  const sqlSetVis = sqlSetVisibility(req.body, viewer, q.values);
  if (sqlSetVis) q.names.push(sqlSetVis);
  if (q.invalids) {
    throw new CoreError("Invalid record", 400, q.invalids);
  } else if (id && q.names.length) {
    q.values.push(id);
    let sql =
      `UPDATE ${m.schemaTable} AS t1 SET ${q.names.join(",")}` +
      " WHERE " +
      m.pKey +
      "=$" +
      q.values.length;
    // - only if the user can change it (and not deleted)
    const sqlVis = sqlVisibility(viewer, q.values, "t1", true);
    if (sqlVis) sql += " AND " + sqlVis;
    const sqlDel = sqlNotDeleted(m);
    if (sqlDel) sql += " AND " + sqlDel;
    sql +=
      " RETURNING " +
      m.pKey +
      " as id, " +
      sqls.select(m.fields, false, null, "U") +
      ";";
    const data = (await promiseQuery(sql, q.values, true)) as Record<
      string,
      unknown
    > | null;
    if (!data) {
      throw new CoreError("Record not found (or not allowed).", 404);
    }
    return anonymizeRecords(m.fields, data);
  }
  throw new CoreError("Bad request", 400);
};
// #endregion

// #region --------  DELETE ONE / MANY  ----------------------------------------------

// - delete a single record
export async function deleteRecords(
  req: Asker & { entity: string; id: string },
): Promise<unknown> {
  const m = getModel(req.entity),
    id = req.id;
  if (!m) {
    throw new CoreError("Bad request", 400);
  }
  const ids = id.split(",");
  const params: unknown[] = [...ids];
  // - soft delete: the records are flagged as deleted, they stay in the table
  const soft = !!sqlNotDeleted(m);
  let sql: string;
  if (soft) {
    sql = sqlSoftDelete(m, ids);
  } else {
    sql = "DELETE FROM " + m.schemaTable + " AS t1 WHERE t1." + m.pKey;
    sql +=
      ids.length === 1
        ? "=$1"
        : " IN(" + ids.map((_i, idx) => "$" + (idx + 1)).join(",") + ")";
  }
  // - only the records the user can change
  const sqlVis = sqlVisibility(viewerOf(req), params, "t1", true);
  if (sqlVis) sql += " AND " + sqlVis;
  sql += " RETURNING t1." + m.pKey + "::integer AS id;";
  {
    const data = await promiseQuery(sql, params, ids.length === 1);
    if (ids.length === 1 && !data) {
      throw new CoreError("Record not found (or not allowed).", 404);
    }
    // - the comments, favorites and tags of the deleted records go too (kept
    // - w/ soft delete)
    if (!soft) {
      const deletedIds = (
        (Array.isArray(data) ? data : [data]) as { id: number }[]
      ).map((r) => r.id);
      deleteRecordComments(m.id, deletedIds);
      deleteRecordFavorites(m.id, deletedIds);
      deleteRecordTags(m.id, deletedIds);
    }
    return data;
  }
}
// #endregion

export default {
  SQLgetOne,
  SQLgetSome,
  SQLCollecOne,
  getOne,
  getSome,
  getCollection,
  SQLinsert,
  insertManyMax,
  insertOne,
  insertMany,
  updateOne,
  deleteRecords,
};
