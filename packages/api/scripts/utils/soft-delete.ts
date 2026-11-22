/*!
 * metamorphe api :: utils/soft-delete.ts
 * Models w/ "softDelete: true": deleting a record sets its "deleted_at"
 * column (the record stays in the database), and the deleted records are
 * left out everywhere (lists, records, charts, stats, lov, collections,
 * updates, comments).
 *
 * (c) 2026 Olivier Giulieri
 */

import { getModel } from "./model-manager.ts";
import type { Model } from "../types.ts";

export const deletedColumn = "deleted_at";

// - the model keeps deleted records
export const isSoftDelete = (m: Model | string | undefined | null) => {
  const model = typeof m === "string" ? getModel(m) : m;
  return !!model?.softDelete && !model.dataSource;
};

// - SQL condition on the records not deleted, or null (no soft delete)
export const sqlNotDeleted = (
  m: Model | string | undefined | null,
  alias = "t1",
): string | null =>
  isSoftDelete(m) ? `${alias ? alias + "." : ""}${deletedColumn} IS NULL` : null;

// - SQL to delete records (ids in $1, $2...): flags them as deleted
export const sqlSoftDelete = (m: Model, ids: string[]) =>
  `UPDATE ${m.schemaTable} AS t1 SET ${deletedColumn}=timezone('utc', now())` +
  ` WHERE t1.${m.pKey}` +
  (ids.length === 1
    ? "=$1"
    : " IN(" + ids.map((_i, idx) => "$" + (idx + 1)).join(",") + ")") +
  ` AND t1.${deletedColumn} IS NULL`;

export default {
  deletedColumn,
  isSoftDelete,
  sqlNotDeleted,
  sqlSoftDelete,
};
