/*!
 * metamorphe core :: lov.ts
 * Lists of values
 *
 * https://github.com/evoluteur/evolutility-server-node
 * (c) 2026 Olivier Giulieri
 */

import { getModel } from "./model-manager.ts";
import { promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import type { Role } from "./roles.ts";
import { likeContains } from "./sql-select.ts";
import config from "./config.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import { anonymizeText, lovTextIsPii } from "./pii.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import type { Field } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"',
  lovSize = config.lovSize || 100;

// - params: the search is $1 (if any); the records of a linked model
// - (f.object) are filtered by visibility, not the values of a plain list
const SQLlovOne = (
  f: Partial<Field>,
  search?: string,
  viewer?: Viewer,
  params: unknown[] = [],
) => {
  const col = f.lovColumn || "name";
  let sql = `SELECT id, "${col}" as text`;
  if (f.lovIcon) {
    sql += ", icon";
  }
  sql += ` FROM ${schema}."${f.lovTable}"`;
  const ws: string[] = [];
  if (search) {
    ws.push(`"${col}" ILIKE $1`);
  }
  const sqlVis =
    f.object && getModel(f.object) ? sqlVisibility(viewer, params, "") : null;
  if (sqlVis) ws.push(sqlVis);
  // - not the deleted records (soft delete)
  const sqlDel = f.object ? sqlNotDeleted(f.object, "") : null;
  if (sqlDel) ws.push(sqlDel);
  if (ws.length) {
    sql += " WHERE " + ws.join(" AND ");
  }
  sql += ` ORDER BY UPPER("${col}") ASC LIMIT ${lovSize};`;
  return sql;
};

// - returns list of possible values for a field (usually for dropdown)
// - sample url: http://localhost:2000/api/v1/todo/lov/category
export const lovOne = async (
  req: { entity: string; user?: { id: number } | null; role?: Role | null; field: string; search?: string },
): Promise<{ id: unknown; text: unknown; icon?: unknown }[]> => {
  const mid = req.entity,
    m = getModel(mid),
    fid = req.field,
    search = req.search;

  if (!m) {
    throw new CoreError(`Model not found: "${mid}".`, 404);
  }

  let f: Partial<Field> | undefined = m.fieldsH![fid as string];
  if (!f && fid === mid) {
    // if field id = entity id, use the entity itself as the lov
    f = {
      id: "entity",
      object: m.id,
      lovColumn: m.fields[0].column,
      lovTable: m.table,
    };
  }
  if (!f) {
    throw new CoreError(`Invalid field "${fid}".`, 400);
  }

  // - labels w/ personal information (pii): anonymized, and no search on them
  const pii =
    lovTextIsPii(f as Field) ||
    (f.id === "entity" && !!m.fields[0].pii);
  const q = pii ? undefined : search;
  const params: unknown[] = q ? [likeContains(q)] : [];
  const sql = SQLlovOne(f, q, viewerOf(req), params);
  const rows = ((await promiseQuery(sql, params, false)) || []) as {
    id: unknown;
    text: unknown;
    icon?: unknown;
  }[];
  if (pii) {
    rows.forEach((r) => {
      if (typeof r.text === "string") r.text = anonymizeText(r.text);
    });
  }
  return rows;
};

export default {
  lovOne,
  SQLlovOne,
};
