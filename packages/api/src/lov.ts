/*!
 * @metamorphe/api :: lov.ts
 * GET /:entity/lov/:field — list of values of a field (see core/lov.ts).
 * POST /:entity/lov/:field { names } — adds the missing values, returns
 * the ids of all of them (import of a CSV).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import lov from "@metamorphe/core/lov";
import { sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

// - sample url: http://localhost:2000/api/v1/todo/lov/category
export const lovOne = async (req: Request, res: Response) => {
  logger.logReq("LOV ONE", req);
  try {
    const rows = await lov.lovOne({
      entity: req.params.entity as string,
      field: req.params.field as string,
      search: req.query.search as string | undefined,
      user: req.user,
      role: req.role,
    });
    return sendRows(res, rows);
  } catch (err) {
    return sendQueryError(res, err);
  }
};

// - body: { names: ["Herb", "Tropical"] } => [{ id, text }]
export const lovAdd = async (req: Request, res: Response) => {
  logger.logReq("LOV ADD", req);
  try {
    const rows = await lov.lovAdd({
      entity: req.params.entity as string,
      field: req.params.field as string,
      names: req.body?.names,
    });
    return res.json(rows);
  } catch (err) {
    return sendQueryError(res, err);
  }
};

export default { lovOne, lovAdd };
