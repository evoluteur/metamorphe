/*!
 * @metamorphe/core :: mass-update.ts
 * Change fields of many records at once: POST /:entity/massupdate?<filters>
 * body = { changes: [{ field, op, value?, value2? }], dryRun?, preview? }
 * (a single change can also be given as { field, op, value?, value2? }).
 * The records are selected with the same filters and search as the list
 * (query string) and the visibility rules apply. dryRun only counts them,
 * preview returns the first records w/ the current and new values of the
 * fields.
 */

import dico, { fieldTypes as ft } from "./dico.ts";
import { getModel } from "./model-manager.ts";
import { db, promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import type { Role } from "./roles.ts";
import config from "./config.ts";
import { sqlFilters } from "./list.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import type { Field, Model } from "./types.ts";

export interface MassUpdateChange {
  field?: string;
  op?: string;
  value?: unknown;
  value2?: unknown;
}

export interface MassUpdateBody extends MassUpdateChange {
  changes?: MassUpdateChange[];
  dryRun?: boolean;
  preview?: boolean;
}

// - the changes of a request
export const changesOf = (body: MassUpdateBody): MassUpdateChange[] =>
  body.changes ?? (body.field ? [body] : []);

// - number of records in a preview
export const previewSize = 10;

// - operations available for a field (also used by the UI)
const textOps = [
  "upper",
  "lower",
  "capitalize",
  "trim",
  "prefix",
  "suffix",
  "replace",
];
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
  !dico.fieldIsArray(f) &&
  f.column !== "id" &&
  !([ft.json, ft.list, ft.image, ft.hidden, "formula"] as string[]).includes(
    f.type as string,
  );

type Result =
  { sql: string; params: unknown[]; n?: number } | { error: string };

const isNum = (v: unknown) =>
  (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) &&
  Number.isFinite(Number(v));

// - column of the title of the records
const sqlTitle = (m: Model) => {
  const titleF = m.titleField ? m.fieldsH?.[m.titleField] : undefined;
  return titleF ? `t1."${titleF.column}"` : `t1.${m.pKey}`;
};

// - SQL expression for the new value of a field (values go in params, and
// - only once the change is known to be valid)
function sqlNewValue(
  f: Field,
  ch: MassUpdateChange,
  params: unknown[],
): { expr: string } | { error: string } {
  const op = ch.op || "";
  if (!massUpdateOps(f).includes(op)) {
    return { error: `Operation "${op}" not allowed for field "${f.id}".` };
  }
  const col = `t1."${f.column}"`;
  const p = (v: unknown) => {
    params.push(v);
    return "$" + params.length;
  };
  const value = ch.value;
  const noValue = value === undefined || value === null || value === "";
  switch (op) {
    case "clear":
      return { expr: "NULL" };
    case "toggle":
      return { expr: `NOT COALESCE(${col}, false)` };
    case "upper":
      return { expr: `UPPER(${col})` };
    case "lower":
      return { expr: `LOWER(${col})` };
    case "capitalize":
      return { expr: `INITCAP(${col})` };
    case "trim":
      return { expr: `TRIM(${col})` };
    case "round": {
      const digits = noValue ? 0 : Number(value);
      if (!Number.isInteger(digits) || digits < 0 || digits > 10) {
        return { error: "Invalid number of decimals." };
      }
      return { expr: `ROUND(${col}::numeric, ${digits})` };
    }
  }
  if (noValue) return { error: `A value is needed for "${op}".` };
  switch (op) {
    case "set":
      if (f.type === ft.bool) {
        return {
          expr:
            p(value === true || value === "true" || value === "1") +
            "::boolean",
        };
      }
      if (dico.fieldIsNumber(f)) {
        if (!isNum(value)) return { error: "The value must be a number." };
        return { expr: p(Number(value)) };
      }
      return { expr: p(String(value)) };
    case "add":
    case "multiply":
      if (!isNum(value)) return { error: "The value must be a number." };
      return {
        expr: `${col} ${op === "add" ? "+" : "*"} ${p(Number(value))}::numeric`,
      };
    case "shiftDays":
      if (!Number.isInteger(Number(value))) {
        return { error: "The number of days must be an integer." };
      }
      return {
        expr: `(${col} + ${p(Number(value))}::integer * INTERVAL '1 day')::date`,
      };
    case "prefix":
      return { expr: `${p(String(value))}::text || ${col}` };
    case "suffix":
      return { expr: `${col} || ${p(String(value))}::text` };
    case "replace":
      return {
        expr: `REPLACE(${col}, ${p(String(value))}::text, ${p(String(ch.value2 ?? ""))}::text)`,
      };
  }
  return { error: `Unknown operation "${op}".` };
}

// - SQL to count (dryRun), preview or change the records, values go in params
// - a preview of an incomplete request (no operation or value yet) still
//   returns the records w/ the current values, and no new value for the
//   incomplete changes
export function sqlMassUpdate(
  m: Model,
  body: MassUpdateBody,
  query: Record<string, string | undefined>,
  viewer?: Viewer,
  userId?: number | null,
): Result {
  const changes = changesOf(body);
  if (!changes.length) return { error: "Choose a field to change." };
  const params: unknown[] = [];
  const seen = new Set<string>();
  const built: { f: Field; expr: string | null }[] = [];
  for (const ch of changes) {
    const f = ch.field ? m.fieldsH?.[ch.field] : undefined;
    if (!f || !isUpdatable(f)) {
      return { error: `Invalid field: "${ch.field}".` };
    }
    if (seen.has(f.id)) {
      return { error: `Field "${f.id}" is changed twice.` };
    }
    seen.add(f.id);
    const r = sqlNewValue(f, ch, params);
    if ("error" in r) {
      if (!body.preview) return { error: r.error };
      built.push({ f, expr: null });
    } else {
      built.push({ f, expr: r.expr });
    }
  }

  // - records to change: filters, search and visibility
  const where = sqlFilters(m, query, params, viewer);
  const sqlVis = sqlVisibility(viewer, params, "t1", true);
  if (sqlVis) where.push(sqlVis);
  const sqlWhere = where.length ? " WHERE " + where.join(" AND ") : "";

  if (body.preview) {
    const cols = built
      .map(
        (b, i) => `t1."${b.f.column}" AS c${i}, ${b.expr ?? "NULL"} AS p${i}`,
      )
      .join(", ");
    return {
      sql:
        `SELECT t1.${m.pKey} AS id, ${sqlTitle(m)} AS title, ${cols} ` +
        `FROM ${m.schemaTable} AS t1${sqlWhere} ` +
        `ORDER BY t1.${m.pKey} LIMIT ${previewSize}`,
      params,
      n: built.length,
    };
  }
  if (body.dryRun) {
    return {
      sql: `SELECT count(*)::integer AS count FROM ${m.schemaTable} AS t1${sqlWhere}`,
      params,
    };
  }
  let sets = built.map((b) => `"${b.f.column}"=${b.expr}`).join(", ");
  if (config.wWhoIs && userId) {
    params.push(userId);
    sets += `, updated_by=$${params.length}`;
  }
  // - the filters were built before the SET values: placeholders are numbered
  return {
    sql:
      `WITH u AS (UPDATE ${m.schemaTable} AS t1 SET ${sets}${sqlWhere}` +
      " RETURNING 1) SELECT count(*)::integer AS count FROM u",
    params,
  };
}

// - change fields of the records matching the filters (query); returns the
// - number of records changed (or to change w/ dryRun), or w/ preview the
// - first records w/ their current and new values
export const massUpdate = async (req: {
  entity: string;
  body?: Record<string, unknown>;
  query?: Record<string, unknown>;
  user?: { id: number } | null;
  role?: Role | null;
}) => {
  const m = getModel(req.entity);
  if (!m || m.dataSource) {
    throw new CoreError("Model not found.", 404);
  }
  const body = (req.body || {}) as MassUpdateBody;
  const q = sqlMassUpdate(
    m,
    body,
    (req.query || {}) as Record<string, string | undefined>,
    viewerOf(req),
    req.user?.id,
  );
  if ("error" in q) {
    throw new CoreError(q.error!, 400);
  }
  if (body.preview) {
    const rows = await db.conn.manyOrNone<Record<string, unknown>>(
      q.sql,
      q.params,
    );
    return {
      rows: rows.map((r) => ({
        id: r.id,
        title: r.title,
        values: Array.from({ length: q.n || 0 }, (_, i) => ({
          current: r["c" + i],
          proposed: r["p" + i],
        })),
      })),
    };
  }
  const data = (await promiseQuery(q.sql, q.params, true)) as {
    count: number;
  };
  return { count: data.count, dryRun: !!body.dryRun };
};

export default { massUpdate, sqlMassUpdate, massUpdateOps };
