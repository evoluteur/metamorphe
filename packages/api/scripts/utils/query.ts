/*!
 * evolutility-server-node :: utils/query.ts
 *
 * https://github.com/evoluteur/evolutility-server-node
 * (c) 2026 Olivier Giulieri
 */

import type { Response } from "express";
import config from "../../config.ts";
import { badRequest, sendError } from "./errors.ts";
import { isCoreError } from "@metamorphe/core/errors";
import logger from "./logger.ts";

// - the database connection is in core
import { db, closeDb, promiseQuery } from "@metamorphe/core/db";
export { db, closeDb, promiseQuery };

// - keep only characters safe in a file name (the name comes from a model id)
export const csvFileName = (name?: string | null) =>
  (name || "export").replace(/[^a-zA-Z0-9._-]/g, "_") + ".csv";

function sendCSV(
  res: Response,
  rows: Record<string, unknown>[] | null,
  fileName?: string | null,
) {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${csvFileName(fileName)}"`,
  );
  if (!rows || !rows.length) return res.end("");
  const keys = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const lines = rows.map((row) => keys.map((k) => escape(row[k])).join(","));
  res.end(lines.join("\r\n"));
}

// - answer w/ the rows of a query (JSON or CSV): one record (or null), or
// - a list w/ the headers "_count" and "_full_count"
export function sendRows(
  res: Response,
  data: unknown,
  singleRecord?: boolean,
  format?: string | null,
  header?: Record<string, string> | null,
  fileName?: string | null,
) {
  if (format === "csv") {
    const results = ((data || []) as Record<string, unknown>[]).slice();
    if (results.length) {
      if (header) {
        const keys = Object.keys(results[0]);
        const headerRow: Record<string, unknown> = {};
        keys.forEach((key) => (headerRow[key] = header[key] || key));
        results.unshift(headerRow);
      }
      logger.logCount(results.length || 0);
      return sendCSV(res, results, fileName);
    }
    return sendCSV(res, null, fileName);
  }
  if (singleRecord) {
    logger.logCount(1);
    return res.json(data ?? null);
  }
  const results = (data || []) as Record<string, unknown>[];
  res.setHeader("_count", results.length);
  if (results.length && results[0]._full_count) {
    res.setHeader("_full_count", results[0]._full_count as string);
  }
  logger.logCount(results.length || 0);
  return res.json(results);
}

// - answer a failed query: a CoreError w/ its status, else a database error
export function sendQueryError(res: Response, err: unknown) {
  if (isCoreError(err)) {
    return sendError(res, err);
  }
  logger.logError(err);
  return badRequest(
    res,
    "Database error - " + (err as { message?: string })?.message,
    500,
  );
}

// - run a query and return the result in request
export function runQuery(
  res: Response,
  sql: string,
  values: unknown[],
  singleRecord?: boolean,
  format?: string | null,
  header?: Record<string, string> | null,
  fnPrep?: (data: unknown) => unknown,
  fileName?: string | null,
) {
  logger.logSQL(sql);
  db.conn[singleRecord ? "one" : "many"](sql, values)
    .then((data: unknown) => {
      const results = (data || []) as Record<string, unknown>[];
      return sendRows(
        res,
        fnPrep ? fnPrep(results) : results,
        singleRecord,
        format,
        header,
        fileName,
      );
    })
    .catch((err: { code?: number; message: string }) => {
      if (err.code === 0) {
        logger.logError(err);
        if (format === "csv") {
          return sendCSV(res, [{ id: null }], fileName);
        }
        return res.json(singleRecord ? null : []);
      }
      return sendQueryError(res, err);
    });
}

export default {
  db,
  runQuery,
  sendRows,
  sendQueryError,
  promiseQuery,
  csvFileName,
};
