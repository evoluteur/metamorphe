/*!
 * @metamorphe/api :: list.ts
 * GET /:entity — lists of records (JSON or CSV), see core/list.ts.
 * JSON: { rows, total, totalAll } — total: records matching the filters and
 * search (for the pagination), totalAll: all of them (only w/ filters).
 * Exports (all the fields, no pages): ?format=csv (up to csvSize records)
 * and ?format=json (an array of records, up to jsonSize).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import { getModel } from "@metamorphe/core/model-manager";
import list, { csvHeader } from "@metamorphe/core/list";
import { csvFileName, sendQueryError, sendRows } from "./utils/query.ts";
import logger from "./utils/logger.ts";

// - returns a set of records (filtered and sorted)
// - sample url: http://localhost:3000/api/v1/todo?category=eq.3&order=title.asc&pageSize=50
export const getMany = async (req: Request, res: Response) => {
  logger.logReq("GET MANY", req);
  const entity = req.params.entity as string;
  const format = (req.query.format as string) || null;
  const isCSV = format === "csv";
  const isJSON = format === "json";
  try {
    const who = { entity, query: req.query, user: req.user, role: req.role };
    if (isJSON) {
      // - JSON export: an array of records (a file to download)
      const rows = await list.getMany(who, true);
      logger.logCount(rows.length);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${csvFileName(entity, "json")}"`,
      );
      return res.json(rows);
    }
    if (!isCSV) {
      // - JSON: { rows, total, totalAll } (totalAll w/ filters or search)
      const page = await list.getManyPage(who);
      logger.logCount(page.rows.length);
      return res.json(page);
    }
    const rows = await list.getMany(who, true);
    const m = getModel(entity)!;
    return sendRows(res, rows, false, format, csvHeader(m.fields), m.id);
  } catch (err) {
    return sendQueryError(res, err);
  }
};

export default { getMany };
