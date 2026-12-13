/*!
 * @metamorphe/core :: counts.ts
 * Number of records and of comments of each object (page "My Apps"), as the
 * user sees them: only the records they can see (visibility), not deleted.
 */

import config from "./config.ts";
import { models } from "./model-manager.ts";
import { promiseQuery } from "./db.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import { canSeeModel } from "./model-access.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import type { Role } from "./roles.ts";
import type { Model } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"';

export interface ObjectCounts {
  /** Object (model id) */
  id: string;
  records: number | null;
  comments: number | null;
}

/** SQL of the counts of an object (w/o comments if the table is missing) */
export function sqlCounts(m: Model, viewer?: Viewer, withComments = true) {
  const params: unknown[] = [];
  const ws: string[] = [];
  const vis = sqlVisibility(viewer, params);
  if (vis) ws.push(vis);
  const del = sqlNotDeleted(m);
  if (del) ws.push(del);
  let comments = "null::integer";
  if (withComments) {
    params.push(m.id);
    comments =
      `coalesce(sum((SELECT count(*) FROM ${schema}.evol_comment AS cm` +
      ` WHERE cm.entity=$${params.length} AND cm.record_id=t1.${m.pKey})), 0)::integer`;
  }
  return {
    sql:
      `SELECT count(*)::integer AS records, ${comments} AS comments` +
      ` FROM ${m.schemaTable} AS t1` +
      (ws.length ? " WHERE " + ws.join(" AND ") : ""),
    params,
  };
}

const countsOf = async (m: Model, viewer: Viewer): Promise<ObjectCounts> => {
  for (const withComments of [true, false]) {
    try {
      const q = sqlCounts(m, viewer, withComments);
      const row = (await promiseQuery(q.sql, q.params, true)) as {
        records: number;
        comments: number | null;
      } | null;
      return {
        id: m.id,
        records: row?.records ?? 0,
        comments: row?.comments ?? null,
      };
    } catch {
      // - again w/o the comments (no table evol_comment), then give up
    }
  }
  return { id: m.id, records: null, comments: null };
};

/** Counts of all the objects w/ data (not the Designer ones) */
export async function getCounts(req: {
  user?: { id: number } | null;
  role?: Role | null;
}): Promise<ObjectCounts[]> {
  const viewer = viewerOf(req);
  const objects = Object.values(models).filter(
    (m) =>
      !m.dataSource &&
      m.active !== false &&
      m.schemaTable &&
      canSeeModel(viewer, m.id),
  );
  return Promise.all(objects.map((m) => countsOf(m, viewer)));
}

export default { getCounts, sqlCounts };
