/*!
 * @metamorphe/core :: lov.ts
 * Lists of value
 */

import { getModel } from "./model-manager.ts";
import { promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import type { Role } from "./roles.ts";
import { likeContains, lovKeyCol } from "./sql-select.ts";
import config from "./config.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import { anonymizeText, lovTextIsPii } from "./pii.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import type { Field } from "./types.ts";
import { sqlUsersLov, sysFilterField } from "./sys-filters.ts";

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
  let sql = `SELECT ${f.lovKey ? lovKeyCol(f) + " AS id" : "id"}, "${col}" as text`;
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
export const lovOne = async (req: {
  entity: string;
  user?: { id: number } | null;
  role?: Role | null;
  field: string;
  search?: string;
}): Promise<{ id: unknown; text: unknown; icon?: unknown }[]> => {
  const mid = req.entity,
    m = getModel(mid),
    fid = req.field,
    search = req.search;

  if (!m) {
    throw new CoreError(`Model not found: "${mid}".`, 404);
  }

  // - users who created (or last updated) records ("_created_by")
  const sys = m.fieldsH![fid] ? undefined : sysFilterField(m, fid);
  if (sys?.type === "lov") {
    const params: unknown[] = [];
    const ws: string[] = [];
    const sqlDel = sqlNotDeleted(m);
    if (sqlDel) ws.push(sqlDel);
    const sqlVis = sqlVisibility(viewerOf(req), params);
    if (sqlVis) ws.push(sqlVis);
    const sql = sqlUsersLov(m, sys.column as string, ws, lovSize);
    return ((await promiseQuery(sql, params, false)) || []) as {
      id: unknown;
      text: unknown;
    }[];
  }

  let f: Partial<Field> | undefined = m.fieldsH![fid as string];
  if (!f && fid === mid) {
    // if field id = entity id, use the entity itself as the lov
    f = {
      id: "entity",
      object: m.id,
      lovColumn: m.fields[0].column,
      lovTable: m.table,
      lovKey: m.pKey,
    };
  }
  if (!f) {
    throw new CoreError(`Invalid field "${fid}".`, 400);
  }

  // - labels w/ personal information (pii): anonymized, and no search on them
  const pii =
    lovTextIsPii(f as Field) || (f.id === "entity" && !!m.fields[0].pii);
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

// - adds values to the table of a list of values (the ones missing, case
// - ignored, in the order given), returns the ids of all the values given.
// - Used by the import of a CSV: the ids come from the database.
export const lovAdd = async (req: {
  entity: string;
  field: string;
  names: unknown;
}): Promise<{ id: number; text: string }[]> => {
  const m = getModel(req.entity);
  if (!m || m.dataSource) {
    throw new CoreError(`Model not found: "${req.entity}".`, 404);
  }
  const f = m.fieldsH![req.field];
  if (!f || (f.type !== "lov" && f.type !== "list")) {
    throw new CoreError(
      `Invalid field "${req.field}" (not a list of values).`,
      400,
    );
  }
  if (f.object || !f.lovTable) {
    throw new CoreError(
      `The values of "${req.field}" are records of "${f.object}": add them there.`,
      400,
    );
  }
  if (
    !Array.isArray(req.names) ||
    req.names.some((n) => typeof n !== "string")
  ) {
    throw new CoreError('"names" must be a list of texts.', 400);
  }
  // - distinct (case ignored), not empty
  const seen = new Set<string>();
  const names = (req.names as string[])
    .map((n) => n.trim())
    .filter((n) => {
      const k = n.toUpperCase();
      if (!n || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  if (!names.length) return [];
  const t = `${schema}."${f.lovTable}"`;
  const col = `"${f.lovColumn || "name"}"`;
  await promiseQuery(
    `INSERT INTO ${t} (${col})
SELECT v.name FROM unnest($1::text[]) WITH ORDINALITY AS v(name, ord)
WHERE NOT EXISTS (SELECT 1 FROM ${t} x WHERE UPPER(x.${col}) = UPPER(v.name))
ORDER BY v.ord RETURNING ${lovKeyCol(f)} AS id;`,
    [names],
    false,
  );
  const rows = ((await promiseQuery(
    `SELECT ${lovKeyCol(f)} AS id, ${col} AS text FROM ${t} WHERE UPPER(${col}) = ANY($1::text[]) ORDER BY 1;`,
    [names.map((n) => n.toUpperCase())],
    false,
  )) || []) as { id: number; text: string }[];
  return rows;
};

export default {
  lovOne,
  lovAdd,
  SQLlovOne,
};
