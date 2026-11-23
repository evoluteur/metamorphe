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
import {
  runQuery,
  promiseQuery,
  sendQueryError,
  sendRows,
} from "./utils/query.ts";
import records from "@metamorphe/core/records";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import config from "../config.ts";
import { deleteRecordComments } from "@metamorphe/core/comments";
import { deleteRecordFavorites } from "@metamorphe/core/favorites";
import { deleteRecordTags } from "@metamorphe/core/tags";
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

// #region --------  GET ONE, COLLECTIONS  (see core/records.ts) ----------------

// - get one record by ID
// - sample url: http://localhost:3000/api/v1/todo/16
export const getOne = async (req: Request, res: Response) => {
  logger.logReq("GET ONE", req);
  try {
    const record = await records.getOne({
      entity: req.params.entity as string,
      id: req.params.id as string,
      shallow: !!req.query.shallow,
      user: req.user,
      role: req.role,
    });
    return sendRows(res, record, true);
  } catch (err) {
    return sendQueryError(res, err);
  }
};

// - records of a collection of a record
// - sample url: http://localhost:3000/api/v1/winecellar/collec/wine_tasting?id=1
export async function getCollectionsOne(req: Request, res: Response) {
  logger.logReq("GET ONE-COLLEC", req);
  try {
    const rows = await records.getCollection({
      entity: req.params.entity as string,
      collec: req.params.collec as string,
      parentId: req.query.id,
      user: req.user,
      role: req.role,
    });
    return sendRows(res, rows);
  } catch (err) {
    return sendQueryError(res, err);
  }
}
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

export default {
  getOne,
  insertOne,
  updateOne,
  deleteX,
  getCollectionsOne,
};
