/*!
 * @metamorphe/core :: source-refresh.ts
 * Refresh the records of a model from its outside source (model.source, ex:
 * the GitHub repos of a user): new records are added, the others (same
 * title, ex: same repo name) updated. New values of lists (ex: languages)
 * are added to the model and to their tables. Values of lists given as text
 * (ex: a column of a Google Sheet) get their ids (new ones are added).
 */

import { db } from "./db.ts";
import config from "./config.ts";
import { CoreError } from "./errors.ts";
import { sqlCreatePopulateLOV, tableName, tableWithSchema } from "./ddl.ts";
import mm from "./model-manager.ts";
import store from "./model-store.ts";
import { sqlValue, type Template } from "./templates.ts";
import { withFetchedData } from "./template-fetch.ts";
import { lovAdd } from "./lov.ts";
import type { Field, Model } from "./types.ts";

type Row = Record<string, unknown>;

export interface RefreshResult {
  added: number;
  updated: number;
  total: number;
}

// - columns and values of a row (fields of the model only)
export const rowColumns = (m: Model, row: Row) => {
  const pKey = m.pKey || "id";
  const cols: string[] = [];
  const values: unknown[] = [];
  m.fields.forEach((f: Field) => {
    if (f.onlyUI || f.type === "formula" || f.id === pKey) return;
    if (!(f.id in row)) return;
    cols.push(f.column || f.id);
    values.push(sqlValue(f, row[f.id]));
  });
  return { cols, values };
};

// - lov values given as text (ex: from a CSV) -> their ids (the values
//   missing are added to the list)
async function lovTextsToIds(m: Model, rows: Row[]) {
  for (const f of m.fields) {
    if (f.type !== "lov" || f.object || !f.lovTable) continue;
    const texts = rows
      .map((r) => r[f.id])
      .filter((v): v is string => typeof v === "string");
    if (!texts.length) continue;
    const list = await lovAdd({ entity: m.id, field: f.id, names: texts });
    const ids = new Map(list.map((l) => [String(l.text).toUpperCase(), l.id]));
    rows.forEach((r) => {
      const v = r[f.id];
      if (typeof v === "string") {
        r[f.id] = ids.get(v.trim().toUpperCase()) ?? null;
      }
    });
  }
}

export async function refreshFromSource(
  entity: string,
  userId: number | null = null,
): Promise<RefreshResult> {
  const stored = await store.getStoredModel(entity);
  const source = (stored as Model | null)?.source;
  if (!stored || !source?.fetch) {
    throw new CoreError(`Model "${entity}" has no source to fetch from.`);
  }
  const {
    _version,
    _updatedAt: _u,
    ...def
  } = stored as Model & {
    _version: number;
    _updatedAt?: string;
  };
  const bp: Template = {
    id: entity,
    name: def.title || entity,
    description: "",
    models: [def as Model],
    fetch: source.fetch,
  };
  const fetched = await withFetchedData(bp, source.params || {});
  const fresh = fetched.models[0];
  const rows = fetched.data?.[entity] || [];

  // - new values of the lists (ex: languages): in the model and their tables
  if (JSON.stringify(fresh.fields) !== JSON.stringify(def.fields)) {
    await store.saveModel(fresh, { id: entity, version: _version });
  }
  const m = mm.models[entity];
  const t = tableWithSchema(tableName(m));
  for (const f of m.fields) {
    if (
      f.type === "lov" &&
      !f.object &&
      Array.isArray(f.list) &&
      f.list.length
    ) {
      await db.conn.multi(sqlCreatePopulateLOV(f, tableName(m)));
    }
  }

  await lovTextsToIds(m, rows);

  // - records: by their title (ex: the name of the repo)
  const pKey = m.pKey || "id";
  const keyField = m.fields.find(
    (f: Field) => f.id === (m.titleField || "name"),
  );
  if (!keyField) throw new CoreError(`Model "${entity}" has no title field.`);
  const keyCol = keyField.column || keyField.id;
  let added = 0;
  let updated = 0;
  await db.conn.tx(async (tx) => {
    const existing = await tx.any<{ id: unknown; k: unknown }>(
      `SELECT "${pKey}" AS id, "${keyCol}" AS k FROM ${t}`,
    );
    const idOf = new Map(existing.map((r) => [String(r.k), r.id]));
    for (const row of rows) {
      const k = row[keyField.id];
      if (k === null || k === undefined || k === "") continue;
      const { cols, values } = rowColumns(m, row);
      const id = idOf.get(String(k));
      if (id !== undefined) {
        const sets = cols.map((c, i) => `"${c}"=$${i + 1}`);
        const vals = [...values];
        if (config.wWhoIs && userId) {
          vals.push(userId);
          sets.push(`updated_by=$${vals.length}`);
        }
        vals.push(id);
        await tx.none(
          `UPDATE ${t} SET ${sets.join(", ")} WHERE "${pKey}"=$${vals.length}`,
          vals,
        );
        updated++;
      } else {
        const c = [...cols];
        const v = [...values];
        if (config.wWhoIs && userId) {
          c.push("created_by", "updated_by");
          v.push(userId, userId);
        }
        if (config.wVisibility && config.wWhoIs) {
          c.push("visibility");
          v.push("public");
        }
        const r = await tx.one<{ id: unknown }>(
          `INSERT INTO ${t} (${c.map((x) => `"${x}"`).join(", ")}) VALUES (${v.map((_, i) => "$" + (i + 1)).join(", ")}) RETURNING "${pKey}" AS id`,
          v,
        );
        // - same title again in the source: updates this record
        idOf.set(String(k), r.id);
        added++;
      }
    }
  });
  return { added, updated, total: rows.length };
}

export default { refreshFromSource };
