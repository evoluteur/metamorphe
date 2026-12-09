/*!
 * @metamorphe/api :: crud.ts
 * CRUD (Create, Read, Update, Delete) end-points
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import records from "@metamorphe/core/records";
import { sendQueryError, sendRows } from "./utils/query.ts";
import { sendError } from "./utils/errors.ts";
import logger from "./utils/logger.ts";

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

// - several records by id, w/ all their fields (ex: the Compare view)
// - sample url: http://localhost:3000/api/v1/todo/details?ids=1,4,7
export const getSome = async (req: Request, res: Response) => {
  logger.logReq("GET SOME", req);
  try {
    const rows = await records.getSome({
      entity: req.params.entity as string,
      ids: String(req.query.ids || "").split(","),
      user: req.user,
      role: req.role,
    });
    return sendRows(res, rows);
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

// #region --------  INSERT, UPDATE, DELETE  (see core/records.ts) ----------------

const argsOf = (req: Request) => ({
  entity: req.params.entity as string,
  id: req.params.id as string,
  body: req.body,
  user: req.user,
  role: req.role,
});

// - insert a single record
export const insertOne = async (req: Request, res: Response) => {
  logger.logReq("INSERT ONE", req);
  try {
    return sendRows(res, await records.insertOne(argsOf(req)), true);
  } catch (err) {
    return sendQueryError(res, err);
  }
};

// - insert several records (import of a CSV), body: { records: [...] }
// - answers { inserted, errors: [{ row, message, invalids? }] }
export const insertMany = async (req: Request, res: Response) => {
  logger.logReq("INSERT MANY", req);
  try {
    return res.json(
      await records.insertMany({
        entity: req.params.entity as string,
        records: req.body?.records,
        user: req.user,
        role: req.role,
      }),
    );
  } catch (err) {
    return sendError(res, err);
  }
};

// - update a single record
export const updateOne = async (req: Request, res: Response) => {
  logger.logReq("UPDATE ONE", req);
  try {
    return res.json(await records.updateOne(argsOf(req)));
  } catch (err) {
    return sendError(res, err);
  }
};

// - delete records (ids separated by commas)
export async function deleteX(req: Request, res: Response) {
  logger.logReq("DELETE ONE", req);
  try {
    return res.json(await records.deleteRecords(argsOf(req)));
  } catch (err) {
    return sendError(res, err);
  }
}
// #endregion

export default {
  getOne,
  getSome,
  insertOne,
  insertMany,
  updateOne,
  deleteX,
  getCollectionsOne,
};
