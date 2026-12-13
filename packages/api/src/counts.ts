/*!
 * @metamorphe/api :: counts.ts
 * GET /counts — number of records and comments of each object (see
 * core/counts.ts), for the page "My Apps".
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import { getCounts as coreCounts } from "@metamorphe/core/counts";
import { sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

export async function getCounts(req: Request, res: Response) {
  logger.logReq("GET COUNTS", req);
  try {
    const data = await coreCounts({ user: req.user, role: req.role });
    return sendRows(res, data, false);
  } catch (err) {
    return sendQueryError(res, err);
  }
}

export default { getCounts };
