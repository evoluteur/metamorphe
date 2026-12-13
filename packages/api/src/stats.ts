/*!
 * @metamorphe/api :: stats.ts
 * GET /:entity/stats — min, max, average... of the fields (see core/stats.ts).
 * Accepts the same filters and search as the list (ex: ?complete=0).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import stats from "@metamorphe/core/stats";
import { sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

export async function getStats(req: Request, res: Response) {
  logger.logReq("GET STATS", req);
  try {
    const data = await stats.getStats({
      entity: req.params.entity as string,
      user: req.user,
      role: req.role,
      query: req.query as Record<string, unknown>,
    });
    return sendRows(res, data, true);
  } catch (err) {
    return sendQueryError(res, err);
  }
}

export default { getStats };
