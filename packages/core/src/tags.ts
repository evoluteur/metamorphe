/*!
 * metamorphe core :: tags.ts
 * Tags on records of any object, in the shared table "evol_tag" (model
 * "tag"): one row per tag and record. SQL and checks (the end-points are in
 * the API, packages/api/scripts/tags.ts).
 *
 * (c) 2026 Olivier Giulieri
 */

import config from "./config.ts";
import { sqlVisibility, type Viewer } from "./visibility.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import type { Model } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_TAG = `${schema}.evol_tag`;

export const maxTagLength = 50;
export const maxTagsPerRecord = 50;

// #region ----- SQL -------------------------------------------------

// - is the record there (and visible to the viewer, or changeable w/ write)?
export function sqlTagRecord(
  m: Model,
  id: string,
  viewer?: Viewer,
  write = false,
) {
  const params: unknown[] = [id];
  let sql = `SELECT t1.${m.pKey} FROM ${m.schemaTable} AS t1 WHERE t1.${m.pKey}=$1`;
  const vis = sqlVisibility(viewer, params, "t1", write);
  if (vis) sql += " AND " + vis;
  const del = sqlNotDeleted(m);
  if (del) sql += " AND " + del;
  return { sql: sql + " LIMIT 1;", params };
}

export function sqlGetTags(entity: string, id: string) {
  return {
    sql: `SELECT name FROM ${T_TAG} WHERE entity=$1 AND record_id=$2 ORDER BY lower(name);`,
    params: [entity, id],
  };
}

// - once per record (not case sensitive)
export function sqlAddTag(
  entity: string,
  id: string,
  name: string,
  userId: number | null,
) {
  return {
    sql:
      `INSERT INTO ${T_TAG}(entity, record_id, name, created_by)` +
      ` SELECT $1, $2, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM ${T_TAG}` +
      ` WHERE entity=$1 AND record_id=$2 AND lower(name)=lower($3));`,
    params: [entity, id, name, userId],
  };
}

export function sqlRemoveTag(entity: string, id: string, name: string) {
  return {
    sql: `DELETE FROM ${T_TAG} WHERE entity=$1 AND record_id=$2 AND lower(name)=lower($3);`,
    params: [entity, id, name],
  };
}

// - tags of an object, w/ the number of records (that the viewer can see)
export function sqlEntityTags(m: Model, viewer?: Viewer) {
  const params: unknown[] = [m.id];
  const ws = [`tg.entity=$1`];
  const vis = sqlVisibility(viewer, params);
  if (vis) ws.push(vis);
  const del = sqlNotDeleted(m);
  if (del) ws.push(del);
  return {
    sql:
      `SELECT min(tg.name) AS name, count(*)::integer AS count FROM ${T_TAG} tg` +
      ` JOIN ${m.schemaTable} AS t1 ON t1.${m.pKey}=tg.record_id` +
      ` WHERE ${ws.join(" AND ")}` +
      ` GROUP BY lower(tg.name) ORDER BY lower(min(tg.name)) LIMIT 500;`,
    params,
  };
}

// - SQL condition for lists: records w/ the tag (the value is pushed to params)
export function sqlTagFilter(m: Model, tagName: string, params: unknown[]) {
  params.push(m.id);
  const pEntity = "$" + params.length;
  params.push(tagName);
  const pName = "$" + params.length;
  return (
    `EXISTS (SELECT 1 FROM ${T_TAG} tg WHERE tg.entity=${pEntity}` +
    ` AND tg.record_id=t1.${m.pKey} AND lower(tg.name)=lower(${pName}))`
  );
}

// - tags of deleted records
export function sqlDeleteRecordTags(entity: string, ids: (string | number)[]) {
  return {
    sql: `DELETE FROM ${T_TAG} WHERE entity=$1 AND record_id = ANY($2::integer[]);`,
    params: [entity, ids.map(Number)],
  };
}
// #endregion

// - checks a tag: returns it cleaned (trimmed, single spaces) or an error
export function checkTagName(name: unknown): { name?: string; error?: string } {
  if (typeof name !== "string" || !name.trim()) {
    return { error: "The tag can't be empty." };
  }
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length > maxTagLength) {
    return { error: `The tag is too long (${maxTagLength} characters max).` };
  }
  return { name: clean };
}
