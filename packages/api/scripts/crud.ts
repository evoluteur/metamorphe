/*!
 * evolutility-server-node :: crud.ts
 * CRUD (Create, Read, Update, Delete) end-points
 *
 * https://github.com/evoluteur/evolutility-server-node
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import { getModel } from "@metamorphe/core/model-manager";
import { systemFields } from "@metamorphe/core/dico";
import sqls from "@metamorphe/core/sql-select";
import { runQuery, promiseQuery } from "./utils/query.ts";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import config from "../config.ts";
import { deleteRecordComments } from "./comments.ts";
import { deleteRecordFavorites } from "./favorites.ts";
import { deleteRecordTags } from "./tags.ts";
import { anonymizeRecords } from "@metamorphe/core/pii";
import { sqlNotDeleted, sqlSoftDelete } from "@metamorphe/core/soft-delete";
import {
  insertVisibility,
  sqlSetVisibility,
  sqlVisibility,
  viewerOf,
  withVisibility,
  type Viewer,
} from "@metamorphe/core/visibility";
import type { Model, Collection, Field } from "@metamorphe/core/types";

const schema = '"' + (config.schema || "metamorphe") + '"',
  defaultPageSize = config.pageSize || 50;

// #region --------  GET ONE  -------------------------------------------------------
function SQLgetOne(id: string, m: Model, viewer?: Viewer) {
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

// - get one record by ID
// - sample url: http://localhost:3000/api/v1/todo/16
export const getOne = async (req: Request, res: Response) => {
  logger.logReq("GET ONE", req);
  const id = req.params.id as string,
    mid = req.params.entity as string,
    m = getModel(mid);

  if (m) {
    const viewer = viewerOf(req);
    const query = SQLgetOne(id, m, viewer);
    if (!query) {
      return badRequest(res, `Invalid id: "${id}".`, 400);
    }
    const { sql, sqlParams } = query;
    if (m.collections && !req.query.shallow) {
      const qCollecs = m.collections.map((collec) => {
        const params: unknown[] = [id];
        return promiseQuery(
          SQLCollecOne(collec, viewer, params),
          params,
          false,
        );
      });
      qCollecs.unshift(promiseQuery(sql, sqlParams, true));
      const data = (await Promise.all(qCollecs)) as (Record<
        string,
        unknown
      > | null)[];
      if (data && data.length) {
        const d = anonymizeRecords(m.fields, data[0]);
        if (data.length > 1) {
          (d as Record<string, unknown>).collections = {};
          m.collections.forEach((collec, idx) => {
            (
              (d as Record<string, unknown>).collections as Record<
                string,
                unknown
              >
            )[collec.id] = anonymizeRecords(
              collec.fields as Field[],
              data[idx + 1],
            );
          });
        }
        res.json(d);
      } else {
        res.json(data);
      }
    } else {
      runQuery(res, sql, sqlParams, true, null, null, (d) =>
        anonymizeRecords(m.fields, d),
      );
    }
  } else {
    badRequest(res, 'Model not found: "' + mid + '".', 404);
  }
};
// #endregion

// #region --------  INSERT ONE  ----------------------------------------------------

// - insert a single record
export const insertOne = (req: Request, res: Response) => {
  logger.logReq("INSERT ONE", req);
  const m = getModel(req.params.entity as string);
  if (!m) {
    return badRequest(res, "Model not found.", 404);
  }
  const pKey = m.pKey || "id",
    q = sqls.namedValues(m, req.body, "insert", req.user?.id ?? null);
  // - new records are private, unless another visibility is given
  if (withVisibility()) {
    q.names.push("visibility");
    q.values.push(insertVisibility(req.body));
  }

  if (q.invalids) {
    returnInvalid(res, q.invalids);
  } else if (q.names.length) {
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

    runQuery(res, sql, q.values, true, null, null, (d) =>
      anonymizeRecords(m.fields, d),
    );
  } else {
    badRequest(res);
  }
};

function returnInvalid(res: Response, invalids: unknown) {
  logger.logObject("invalids", invalids);
  res.status(500);
  return res.json({
    error: "Invalid record",
    invalids: invalids,
  });
}
// #endregion

// #region --------  UPDATE ONE  ---------------------------------------------------

// - update a single record
export const updateOne = async (req: Request, res: Response) => {
  logger.logReq("UPDATE ONE", req);
  const m = getModel(req.params.entity as string),
    id = req.params.id as string;
  if (!m) {
    return badRequest(res, "Model not found.", 404);
  }
  const viewer = viewerOf(req);
  const q = sqls.namedValues(m, req.body, "update", req.user?.id ?? null);
  // - visibility: only changed by the owner (or admins)
  const sqlSetVis = sqlSetVisibility(req.body, viewer, q.values);
  if (sqlSetVis) q.names.push(sqlSetVis);
  if (q.invalids) {
    returnInvalid(res, q.invalids);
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
    try {
      const data = await promiseQuery(sql, q.values, true);
      if (!data) {
        return badRequest(res, "Record not found (or not allowed).", 404);
      }
      return res.json(anonymizeRecords(m.fields, data));
    } catch (err) {
      logger.logError(err);
      return badRequest(res, "Database error: " + (err as Error).message, 500);
    }
  } else {
    badRequest(res);
  }
};
// #endregion

// #region --------  DELETE ONE / MANY  ----------------------------------------------

// - delete a single record
export async function deleteX(req: Request, res: Response) {
  logger.logReq("DELETE ONE", req);
  const m = getModel(req.params.entity as string),
    id = req.params.id as string;
  if (!m) {
    return badRequest(res);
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
  try {
    const data = await promiseQuery(sql, params, ids.length === 1);
    if (ids.length === 1 && !data) {
      return badRequest(res, "Record not found (or not allowed).", 404);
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
    return res.json(data);
  } catch (err) {
    logger.logError(err);
    return badRequest(res, "Database error: " + (err as Error).message, 500);
  }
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

// - returns sub-collection (nested in UI but relational in DB)
// - sample url: http://localhost:3000/api/v1/winecellar/collec/wine_tasting?id=1
export function getCollectionsOne(req: Request, res: Response) {
  logger.logReq("GET ONE-COLLEC", req);
  const mid = req.params.entity as string;
  const m = getModel(mid),
    collecId = req.params.collec as string,
    collec = m && m.collecsH![collecId];

  if (m && collec) {
    const parentId = parseInt(req.query.id as string, 10);
    if (!parentId) {
      return badRequest(res, "Invalid id.", 400);
    }
    const params: unknown[] = [parentId];
    runQuery(
      res,
      SQLCollecOne(collec, viewerOf(req), params),
      params,
      false,
      null,
      null,
      (rows) => anonymizeRecords(collec.fields as Field[], rows),
    );
  } else {
    badRequest(res);
  }
}

// - the parent id is $1 in params; the records of a linked model are
// - filtered by visibility (not those of a plain table)
const SQLCollecOne = (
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
  getOne,
  SQLgetOne,
  insertOne,
  updateOne,
  deleteX,
  getCollectionsOne,
};
