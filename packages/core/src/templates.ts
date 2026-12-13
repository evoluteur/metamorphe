/*!
 * @metamorphe/core :: templates.ts
 * App templates (Tasks, Contacts, Music...) to create apps from,
 * in the Setup page. A template is a JSON file w/ models (as stored in
 * table "evol_model") and their sample data (generated in
 * packages/models w/ "npm run codegen:templates").
 *
 * Installing a template creates its models (and their tables, see
 * model-store.ts), then adds its sample data to the new tables.
 */

import fs from "fs";
import path from "path";
import config from "./config.ts";
import { db } from "./db.ts";
import logger from "./logger.ts";
import { tableName, tableWithSchema } from "./ddl.ts";
import { fieldIsArray } from "./dico.ts";
import mm from "./model-manager.ts";
import store from "./model-store.ts";
import { CoreError } from "./errors.ts";
import { withFetchedData } from "./template-fetch.ts";
import type { Field, Model } from "./types.ts";

type Row = Record<string, unknown>;

export interface Template {
  id: string;
  name: string;
  description: string;
  icon?: string;
  category?: string;
  version?: string;
  models: Model[];
  data?: Record<string, Row[]>;
  requires?: string[];
  // - values asked when the app is created (ex: a GitHub user name)
  params?: { id: string; label: string; placeholder?: string }[];
  // - data fetched when the app is created (see template-fetch.ts)
  fetch?: string;
  dataNote?: string;
}

// - what the Setup page shows (w/o the models)
export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  icon?: string;
  category?: string;
  models: { id: string; title: string; installed: boolean }[];
  sampleRows: number;
  requires: string[];
  installed: boolean;
  params?: { id: string; label: string; placeholder?: string }[];
  dataNote?: string;
}

// - install a template again, as another app (name), w/ its own tables or
// - on the tables of the first one (shared data)
export interface TemplateCopy {
  name: string;
  newTables?: boolean;
}

export interface InstallReport {
  template: string;
  models: {
    id: string;
    status: "created" | "exists" | "error";
    rows?: number;
    error?: string;
  }[];
}

//#region ----- library -----

export function readLibrary(dir = config.templatesDir): Template[] {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((f) => {
      try {
        const bp = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
        if (bp?.id && Array.isArray(bp.models)) return [bp as Template];
        logger.logError(`Template "${f}": no id or no models.`);
      } catch (err) {
        logger.logError(`Template "${f}": ${(err as Error).message}`);
      }
      return [];
    });
}

const isInstalled = (id: string) => !!mm.models[id];

export const templateInfo = (bp: Template): TemplateInfo => {
  const models = bp.models.map((m) => ({
    id: m.id,
    title: m.title || m.label || m.id,
    installed: isInstalled(m.id),
  }));
  return {
    id: bp.id,
    name: bp.name,
    description: bp.description,
    icon: bp.icon,
    category: bp.category,
    models,
    sampleRows: Object.values(bp.data || {}).reduce(
      (n, rows) => n + rows.length,
      0,
    ),
    requires: bp.requires || [],
    installed: models.every((m) => m.installed),
    ...(bp.params ? { params: bp.params } : {}),
    ...(bp.dataNote ? { dataNote: bp.dataNote } : {}),
  };
};

export const listTemplates = (library = readLibrary()): TemplateInfo[] =>
  library.map(templateInfo);
//#endregion

//#region ----- install -----

// - templates to install, in order: the ones w/ the models they require first
export function installOrder(ids: string[], library: Template[]): Template[] {
  const byId = new Map(library.map((bp) => [bp.id, bp]));
  const byModel = new Map<string, Template>();
  library.forEach((bp) => bp.models.forEach((m) => byModel.set(m.id, bp)));
  const out: Template[] = [];
  const visit = (bp: Template, trail: string[]) => {
    if (out.includes(bp) || trail.includes(bp.id)) return;
    (bp.requires || []).forEach((mid) => {
      if (isInstalled(mid)) return;
      const dep = byModel.get(mid);
      if (!dep) {
        throw new CoreError(
          `Template "${bp.id}" needs the object "${mid}" (not in the library).`,
        );
      }
      visit(dep, [...trail, bp.id]);
    });
    out.push(bp);
  };
  ids.forEach((id) => {
    const bp = byId.get(id);
    if (!bp) throw new CoreError(`Template not found: "${id}".`, 404);
    visit(bp, []);
  });
  return out;
}

// - value of a field for the database
export const sqlValue = (f: Field, v: unknown): unknown => {
  if (v === undefined || v === null) return null;
  if (f.type === "json") return typeof v === "string" ? v : JSON.stringify(v);
  if (fieldIsArray(f) || f.type === "list") {
    return Array.isArray(v) ? v : null;
  }
  return v;
};

// - INSERT for a sample row (its id is its position, unless it has one)
export function sqlInsertRow(
  m: Model,
  row: Row,
  idx: number,
  sys: Row = {},
): { sql: string; values: unknown[] } {
  const pKey = m.pKey || "id";
  const cols: string[] = [pKey];
  const values: unknown[] = [row[pKey] ?? idx + 1];
  m.fields.forEach((f) => {
    if (f.onlyUI || f.type === "formula" || f.id === pKey) return;
    if (!(f.id in row)) return;
    cols.push(f.column || f.id);
    values.push(sqlValue(f, row[f.id]));
  });
  Object.entries(sys).forEach(([c, v]) => {
    cols.push(c);
    values.push(v);
  });
  const sql =
    `INSERT INTO ${tableWithSchema(tableName(m))} (` +
    cols.map((c) => `"${c}"`).join(", ") +
    `) VALUES (${values.map((_, i) => "$" + (i + 1)).join(", ")})`;
  return { sql, values };
}

// - system columns of the sample rows: owned by who installs, seen by all
const sysValues = (userId: number | null): Row => {
  const sys: Row = {};
  if (config.wWhoIs && userId) {
    sys.created_by = userId;
    sys.updated_by = userId;
  }
  if (config.wVisibility && config.wWhoIs) sys.visibility = "public";
  return sys;
};

// - sample data of a model (only in an empty table)
async function addSampleData(
  m: Model,
  rows: Row[],
  userId: number | null,
): Promise<number> {
  const t = tableWithSchema(tableName(m));
  const pKey = m.pKey || "id";
  return db.conn.tx(async (tx) => {
    const { n } = await tx.one<{ n: number }>(
      `SELECT count(*)::int AS n FROM ${t}`,
    );
    if (n > 0) return 0;
    const sys = sysValues(userId);
    for (let i = 0; i < rows.length; i++) {
      const { sql, values } = sqlInsertRow(m, rows[i], i, sys);
      await tx.none(sql, values);
    }
    // - next ids after the sample rows (setval answers the new value: one row)
    await tx.one(
      `SELECT setval(pg_get_serial_sequence($1, $2), (SELECT max("${pKey}") FROM ${t}))`,
      [t, pKey],
    );
    return rows.length;
  });
}

// - key of an app name: "Work tasks" -> "work_tasks" (ids and tables)
export const appKey = (name: string): string => {
  const k = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return /^[0-9]/.test(k) ? "app_" + k : k;
};

// - a template as another app: new ids (and tables, unless shared), its
// - own section (world) named after the app
export function copyTemplate(bp: Template, copy: TemplateCopy): Template {
  const name = copy.name.trim();
  const key = appKey(name);
  if (!key) throw new CoreError(`Invalid app name: "${copy.name}".`);
  const newTables = copy.newTables !== false;
  const single = bp.models.length === 1;
  const newId = (id: string) => (single ? key : `${key}_${id}`);
  const ids = new Map(bp.models.map((m) => [m.id, newId(m.id)]));
  const tables = new Map(bp.models.map((m) => [m.table || m.id, newId(m.id)]));
  const newLovTable = (lovTable: string | undefined) => {
    if (!lovTable || !newTables) return lovTable;
    if (tables.has(lovTable)) return tables.get(lovTable);
    // - lists of values of the model: "{table}_{field}"
    for (const [from, to] of tables) {
      if (lovTable.startsWith(from + "_"))
        return to + lovTable.slice(from.length);
    }
    return lovTable;
  };
  const models = bp.models.map((m) => ({
    ...m,
    id: ids.get(m.id)!,
    // - "parent": an object of the app (not a field of the model)
    ...(m.parent &&
    !m.fields.some((f) => f.id === m.parent) &&
    ids.has(m.parent)
      ? { parent: ids.get(m.parent) }
      : {}),
    table: newTables ? ids.get(m.id)! : m.table || m.id,
    world: name,
    title: single ? name : m.title,
    fields: m.fields.map((f) => ({
      ...f,
      ...(f.object && ids.has(f.object) ? { object: ids.get(f.object) } : {}),
      ...(f.lovTable ? { lovTable: newLovTable(f.lovTable) } : {}),
    })),
    ...(m.collections
      ? {
          collections: m.collections.map((c) => ({
            ...c,
            ...(c.object && ids.has(c.object)
              ? { object: ids.get(c.object) }
              : {}),
          })),
        }
      : {}),
    ...(m.actions
      ? {
          actions: m.actions.map((a) => ({
            ...a,
            ...(ids.has(a.object) ? { object: ids.get(a.object)! } : {}),
          })),
        }
      : {}),
  })) as Model[];
  const data: Record<string, Row[]> = {};
  if (newTables) {
    Object.entries(bp.data || {}).forEach(([mid, rows]) => {
      if (ids.has(mid)) data[ids.get(mid)!] = rows;
    });
  }
  return { ...bp, id: `${bp.id}:${key}`, name, models, data };
}

// - models in the order to create them: the objects their fields point to
// - first (collections are added after, they can point both ways)
export function modelsOrder(models: Model[]): Model[] {
  const ids = new Set(models.map((m) => m.id));
  const out: Model[] = [];
  const visit = (m: Model, trail: string[]) => {
    if (out.includes(m) || trail.includes(m.id)) return;
    m.fields.forEach((f) => {
      const dep = f.object && f.object !== m.id && ids.has(f.object);
      if (dep)
        visit(
          models.find((x) => x.id === f.object)!,
          [...trail, m.id],
        );
    });
    out.push(m);
  };
  models.forEach((m) => visit(m, []));
  return out;
}

export async function installTemplates(
  ids: string[],
  opts: {
    sampleData?: boolean;
    userId?: number | null;
    // - templates installed as other apps (by template id)
    copies?: Record<string, TemplateCopy>;
    // - values asked for the templates (by template id), ex: GitHub user
    params?: Record<string, Record<string, string>>;
  } = {},
  library = readLibrary(),
): Promise<InstallReport[]> {
  const { sampleData = true, userId = null, copies = {}, params = {} } = opts;
  // - data fetched first (ex: from GitHub): nothing is created if it fails
  const fetched: Template[] = [];
  for (const bp of installOrder(ids, library)) {
    fetched.push(await withFetchedData(bp, params[bp.id]));
  }
  const bps = fetched.map((bp) =>
    copies[bp.id]?.name?.trim() ? copyTemplate(bp, copies[bp.id]) : bp,
  );
  const reports = new Map<string, InstallReport>(
    bps.map((bp) => [bp.id, { template: bp.id, models: [] }]),
  );
  const bpOf = new Map<string, Template>();
  bps.forEach((bp) => bp.models.forEach((m) => bpOf.set(m.id, bp)));
  const report = (mid: string, line: InstallReport["models"][number]) =>
    reports.get(bpOf.get(mid)!.id)!.models.push(line);

  const toCreate: Model[] = [];
  bps.forEach((bp) =>
    bp.models.forEach((m) => {
      if (isInstalled(m.id)) report(m.id, { id: m.id, status: "exists" });
      else toCreate.push(m);
    }),
  );

  // - 1. the models (and their tables) w/o their collections, actions and
  // - parent (they can point to models created after)
  const created: Model[] = [];
  for (const m of modelsOrder(toCreate)) {
    try {
      const { collections: _c, actions: _a, parent: _p, ...noCollecs } = m;
      await store.saveModel(noCollecs, { create: true, owner: userId });
      created.push(m);
    } catch (err) {
      logger.logError(err);
      report(m.id, {
        id: m.id,
        status: "error",
        error: (err as Error).message,
      });
    }
  }
  // - 2. their collections and actions, and their sample data
  for (const m of created) {
    try {
      const model =
        m.collections?.length || m.actions?.length || m.parent
          ? (await store.saveModel(m, { id: m.id, version: 1 })).model
          : mm.models[m.id];
      const bpm = bpOf.get(m.id)!;
      // - fetched data (ex: GitHub repos) is the point of the app: always
      const rows = sampleData || bpm.fetch ? bpm.data?.[m.id] || [] : [];
      report(m.id, {
        id: m.id,
        status: "created",
        rows: rows.length ? await addSampleData(model, rows, userId) : 0,
      });
    } catch (err) {
      logger.logError(err);
      report(m.id, {
        id: m.id,
        status: "error",
        error: (err as Error).message,
      });
    }
  }
  // - in the order of the templates
  return bps.map((bp) => {
    const r = reports.get(bp.id)!;
    const pos = (id: string) => bp.models.findIndex((m) => m.id === id);
    r.models.sort((a, b) => pos(a.id) - pos(b.id));
    return r;
  });
}
//#endregion

export default { readLibrary, listTemplates, installTemplates };
