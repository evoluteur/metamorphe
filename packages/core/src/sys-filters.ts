/*!
 * @metamorphe/core :: sys-filters.ts
 * Filters on the columns added to the tables (not fields of the models):
 * dates of creation and last update, users who created and last updated.
 * Ids w/ a "_" so they never clash w/ the fields: "_created_at=gt.2026-01-01",
 * "_created_by=in.1,2".
 */

import config from "./config.ts";
import type { Field, Model } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"';

/** Pseudo field (column and type) of a filter on a system column */
export const sysFilterField = (m: Model, id: string): Field | undefined => {
  if (m.dataSource) return undefined;
  if (config.wTimestamp) {
    if (id === "_created_at") {
      return {
        id,
        type: "datetime",
        column: config.createdDateColumn,
      } as Field;
    }
    if (id === "_updated_at") {
      return {
        id,
        type: "datetime",
        column: config.updatedDateColumn,
      } as Field;
    }
  }
  if (config.wWhoIs && (id === "_created_by" || id === "_updated_by")) {
    return { id, type: "lov", column: id.slice(1) } as Field;
  }
  return undefined;
};

/** SQL of the users who created (or last updated) records of the model, as a
 *  list of values (same label as the records: name, else email) */
export const sqlUsersLov = (
  m: Model,
  column: string,
  where: string[],
  limit: number,
): string =>
  `SELECT DISTINCT u.id, coalesce(u.name, u.email) AS text` +
  ` FROM ${m.schemaTable} AS t1` +
  ` JOIN ${schema}.evol_user AS u ON u.id = t1."${column}"` +
  (where.length ? " WHERE " + where.join(" AND ") : "") +
  ` ORDER BY 2 LIMIT ${limit};`;

export default { sysFilterField, sqlUsersLov };
