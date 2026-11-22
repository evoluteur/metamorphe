/*!
 * metamorphe api :: mass-update.ts
 * Change one field of many records at once: POST /:entity/massupdate?<filters>
 * body = { field, op, value?, value2?, dryRun?, preview? }
 * The records are selected with the same filters and search as the list
 * (query string) and the visibility rules apply. dryRun only counts them,
 * preview returns the first records w/ their current and new values.
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import dico, { fieldTypes as ft } from "./utils/dico.ts";
import { getModel } from "./utils/model-manager.ts";
import { db, promiseQuery } from "./utils/query.ts";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import config from "../config.ts";
import { sqlFilters } from "./list.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./utils/visibility.ts";
import type { Field, Model } from "./types.ts";

export interface MassUpdateBody {
  field?: string;
  op?: string;
  value?: unknown;
  value2?: unknown;
  dryRun?: boolean;
  preview?: boolean;
}

// - number of records in a preview
export const previewSize = 10;

// - operations available for a field (also used by the UI)
const textOps = ["upper", "lower", "capitalize", "trim", "prefix", "suffix", "replace"];
export const massUpdateOps = (f: Field): string[] => {
  if (!isUpdatable(f)) return [];
  if (f.type === ft.bool) return ["set", "toggle"];
  const ops = f.required ? ["set"] : ["set", "clear"];
  if (dico.fieldIsText(f)) return [...ops, ...textOps];
  if (dico.fieldIsNumber(f)) return [...ops, "add", "multiply", "round"];
  if (f.type === ft.date) return [...ops, "shiftDays"];
  return ops;
};

// - fields which can be changed
export const isUpdatable = (f: Field) =>
  !f.readOnly &&
  f.column !== "id" &&
  !(
    [ft.json, ft.list, ft.image, ft.hidden, "formula"] as string[]
  ).includes(f.type as string);

type Result =
  | { sql: string; params: unknown[] }
  | { error: string };

const isNum = (v: unknown) =>
  (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) &&
  Number.isFinite(Number(v));

// - SQL to count (dryRun), preview or change the records, values go in params
// - a preview of an incomplete request (no operation or value yet) still
//   returns the records w/ their current value, and no new value
export function sqlMassUpdate(
  m: Model,
  body: MassUpdateBody,
  query: Record<string, string | undefined>,
  viewer?: Viewer,
  userId?: number | null,
): Result {
  const r = buildMassUpdate(m, body, query, viewer, userId);
  const f = body.field ? m.fieldsH?.[body.field] : undefined;
  if (body.preview && "error" in r && f && isUpdatable(f)) {
    const params: unknown[] = [];
    const where = sqlFilters(m, query, params);
    const sqlVis = sqlVisibility(viewer, params, "t1", true);
    if (sqlVis) where.push(sqlVis);
    return {
      sql:
        `SELECT t1.${m.pKey} AS id, ${sqlTitle(m)} AS title, t1."${f.column}" AS current, ` +
        `NULL AS proposed FROM ${m.schemaTable} AS t1` +
        (where.length ? " WHERE " + where.join(" AND ") : "") +
        ` ORDER BY t1.${m.pKey} LIMIT ${previewSize}`,
      params,
    };
  }
  return r;
}

// - column of the title of the records
const sqlTitle = (m: Model) => {
  const titleF = m.titleField ? m.fieldsH?.[m.titleField] : undefined;
  return titleF ? `t1."${titleF.column}"` : `t1.${m.pKey}`;
};

function buildMassUpdate(
  m: Model,
  body: MassUpdateBody,
  query: Record<string, string | undefined>,
  viewer?: Viewer,
  userId?: number | null,
): Result {
  const f = body.field ? m.fieldsH?.[body.field] : undefined;
  if (!f || !isUpdatable(f)) {
    return { error: `Invalid field: "${body.field}".` };
  }
  const op = body.op || "";
  if (!massUpdateOps(f).includes(op)) {
    return { error: `Operation "${op}" not allowed for field "${f.id}".` };
  }
  const params: unknown[] = [];
  const col = `t1."${f.column}"`;
  const p = (v: unknown) => {
    params.push(v);
    return "$" + params.length;
  };
  const value = body.value;
  const needValue = (): string | null => {
    if (value === undefined || value === null || value === "") {
      return `A value is needed for "${op}".`;
    }
    return null;
  };

  let setExpr: string;
  let err: string | null = null;
  if (op === "clear") {
    setExpr = "NULL";
  } else if (op === "toggle") {
    setExpr = `NOT COALESCE(${col}, false)`;
  } else if (op === "upper") {
    setExpr = `UPPER(${col})`;
  } else if (op === "lower") {
    setExpr = `LOWER(${col})`;
  } else if (op === "capitalize") {
    setExpr = `INITCAP(${col})`;
  } else if (op === "trim") {
    setExpr = `TRIM(${col})`;
  } else if (op === "round") {
    const digits = value === undefined || value === "" ? 0 : Number(value);
    if (!Number.isInteger(digits) || digits < 0 || digits > 10) {
      return { error: "Invalid number of decimals." };
    }
    setExpr = `ROUND(${col}::numeric, ${digits})`;
  } else {
    err = needValue();
    if (err) return { error: err };
    switch (op) {
      case "set":
        if (f.type === ft.bool) {
          setExpr = p(value === true || value === "true" || value === "1");
          setExpr += "::boolean";
        } else if (dico.fieldIsNumber(f)) {
          if (!isNum(value)) return { error: "The value must be a number." };
          setExpr = p(Number(value));
        } else {
          setExpr = p(String(value));
        }
        break;
      case "add":
      case "multiply":
        if (!isNum(value)) return { error: "The value must be a number." };
        setExpr = `${col} ${op === "add" ? "+" : "*"} ${p(Number(value))}::numeric`;
        break;
      case "shiftDays":
        if (!Number.isInteger(Number(value))) {
          return { error: "The number of days must be an integer." };
        }
        setExpr = `(${col} + ${p(Number(value))}::integer * INTERVAL '1 day')::date`;
        break;
      case "prefix":
        setExpr = `${p(String(value))}::text || ${col}`;
        break;
      case "suffix":
        setExpr = `${col} || ${p(String(value))}::text`;
        break;
      case "replace":
        setExpr = `REPLACE(${col}, ${p(String(value))}::text, ${p(String(body.value2 ?? ""))}::text)`;
        break;
      default:
        return { error: `Unknown operation "${op}".` };
    }
  }

  // - records to change: filters, search and visibility
  const where = sqlFilters(m, query, params);
  const sqlVis = sqlVisibility(viewer, params, "t1", true);
  if (sqlVis) where.push(sqlVis);
  const sqlWhere = where.length ? " WHERE " + where.join(" AND ") : "";

  if (body.preview) {
    return {
      sql:
        `SELECT t1.${m.pKey} AS id, ${sqlTitle(m)} AS title, ${col} AS current, ` +
        `${setExpr} AS proposed FROM ${m.schemaTable} AS t1${sqlWhere} ` +
        `ORDER BY t1.${m.pKey} LIMIT ${previewSize}`,
      params,
    };
  }
  if (body.dryRun) {
    return {
      sql: `SELECT count(*)::integer AS count FROM ${m.schemaTable} AS t1${sqlWhere}`,
      params,
    };
  }
  let sets = `"${f.column}"=${setExpr}`;
  if (config.wWhoIs && userId) {
    sets += `, updated_by=${p(userId)}`;
  }
  // - the filters were built before the SET values: placeholders are numbered
  return {
    sql:
      `WITH u AS (UPDATE ${m.schemaTable} AS t1 SET ${sets}${sqlWhere}` +
      " RETURNING 1) SELECT count(*)::integer AS count FROM u",
    params,
  };
}

export const massUpdate = async (req: Request, res: Response) => {
  logger.logReq("MASS UPDATE", req);
  const m = getModel(req.params.entity as string);
  if (!m || m.dataSource) {
    return badRequest(res, "Model not found.", 404);
  }
  const q = sqlMassUpdate(
    m,
    (req.body || {}) as MassUpdateBody,
    req.query as Record<string, string | undefined>,
    viewerOf(req),
    req.user?.id,
  );
  if ("error" in q) {
    return badRequest(res, q.error);
  }
  try {
    if ((req.body || {}).preview) {
      const rows = await db.conn.manyOrNone(q.sql, q.params);
      return res.json({ rows });
    }
    const data = (await promiseQuery(q.sql, q.params, true)) as {
      count: number;
    };
    return res.json({ count: data.count, dryRun: !!(req.body || {}).dryRun });
  } catch (err) {
    logger.logError(err);
    return badRequest(res, "Database error: " + (err as Error).message, 500);
  }
};

export default { massUpdate, sqlMassUpdate, massUpdateOps };
