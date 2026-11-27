/*!
 * @metamorphe/api :: db-tables.ts
 * Tables of the database, and the model proposed for one of them
 * (Designer page "Map a table", see core/db-tables.ts). Admins only.
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import { listTables, tableModel } from "@metamorphe/core/db-tables";
import { sendError } from "./utils/errors.ts";
import logger from "./utils/logger.ts";

// - GET meta/db/tables
export async function getTables(req: Request, res: Response) {
  logger.logReq("GET DB TABLES", req);
  try {
    return res.json(await listTables());
  } catch (err) {
    return sendError(res, err);
  }
}

// - GET meta/db/tables/:table/model (the model is not saved: POST meta/models)
export async function getTableModel(req: Request, res: Response) {
  logger.logReq("GET DB TABLE MODEL", req);
  try {
    return res.json(await tableModel(req.params.table as string));
  } catch (err) {
    return sendError(res, err);
  }
}

export default { getTables, getTableModel };
