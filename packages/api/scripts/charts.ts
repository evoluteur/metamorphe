/*!
 * @metamorphe/api :: charts.ts
 * GET /:entity/chart/:field — data of a chart (see core/charts.ts).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import charts from "@metamorphe/core/charts";
import { sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

// - sample REST url: http://localhost:2000/api/v1/todo/chart/category
// - accepts the same filters and search as the list end-point
export async function getChart(req: Request, res: Response) {
  logger.logReq("GET CHARTS", req);
  try {
    const rows = await charts.getChart({
      entity: req.params.entity as string,
      field: req.params.field as string,
      query: req.query,
      user: req.user,
      role: req.role,
    });
    return sendRows(res, rows);
  } catch (err) {
    return sendQueryError(res, err);
  }
}

export default { getChart };
