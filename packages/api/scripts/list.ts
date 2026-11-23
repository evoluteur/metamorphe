/*!
 * metamorphe api :: list.ts
 * GET /:entity — lists of records (JSON or CSV), see core/list.ts.
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import { getModel } from "@metamorphe/core/model-manager";
import list, { csvHeader } from "@metamorphe/core/list";
import { sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

// - returns a set of records (filtered and sorted)
// - sample url: http://localhost:3000/api/v1/todo?category=eq.3&order=title.asc&pageSize=50
export const getMany = async (req: Request, res: Response) => {
  logger.logReq("GET MANY", req);
  const entity = req.params.entity as string;
  const format = (req.query.format as string) || null;
  const isCSV = format === "csv";
  try {
    const rows = await list.getMany(
      { entity, query: req.query, user: req.user, role: req.role },
      isCSV,
    );
    const m = getModel(entity)!;
    return sendRows(
      res,
      rows,
      false,
      format,
      isCSV ? csvHeader(m.fields) : null,
      m.id,
    );
  } catch (err) {
    return sendQueryError(res, err);
  }
};

export default { getMany };
