/*!
 * @metamorphe/core :: db-tables.ts
 * Tables of the database, and a model proposed for one of them (Designer
 * page "Map a table"): its columns, primary key and foreign keys become the
 * fields of the model. Saving the model (model-store) adds the columns the
 * app needs (system columns) and never drops anything.
 */

import config from "./config.ts";
import { models } from "./model-manager.ts";
import { promiseQuery } from "./db.ts";
import { sysColumns } from "./ddl.ts";
import { arrayTypes } from "./dico.ts";
import { CoreError } from "./errors.ts";
import { isIdentifier } from "./model-validate.ts";
import type { Field, Model } from "./types.ts";

const schemaName = () => config.schema || "metamorphe";

export interface DbTable {
  table: string;
  type: "table" | "view";
  readOnly: boolean;
  /** Models using this table */
  models: string[];
}

export interface DbColumn {
  column: string;
  /** Postgres type (udt_name: "int4", "varchar", "_text" for text[]...) */
  udt: string;
  nullable: boolean;
  default: string | null;
  maxLength: number | null;
  comment: string | null;
}

export interface DbForeignKey {
  column: string;
  refTable: string;
  refColumn: string;
}

export interface DbTableInfo {
  table: string;
  type: "table" | "view";
  readOnly: boolean;
  comment: string | null;
  columns: DbColumn[];
  /** Columns of the primary key */
  pKey: string[];
  /** Foreign keys of one column, to a table of the same schema */
  foreignKeys: DbForeignKey[];
  /** Keys guessed from the names, w/o foreign keys ("grape_id" → table
   *  "wine_grape" or "grape", w/ a column "id"; "category" → table of values
   *  "wine_category") */
  guessedKeys?: DbForeignKey[];
  /** Columns of the tables the foreign keys point to */
  refColumns: Record<string, DbColumn[]>;
}

export interface TableModel {
  model: Model;
  /** Things the user should know (ex: column not mapped) */
  warnings: string[];
}

//#region ---------------- SQL ----------------
export const sqlTables = () => ({
  sql:
    `SELECT table_name AS "table"` +
    `, CASE WHEN table_type='VIEW' THEN 'view' ELSE 'table' END AS type` +
    `, is_insertable_into<>'YES' AS "readOnly"` +
    ` FROM information_schema.tables` +
    ` WHERE table_schema=$1 AND table_name NOT LIKE 'evol%'` +
    ` ORDER BY table_name`,
  params: [schemaName()],
});

export const sqlColumns = (table: string) => ({
  sql:
    `SELECT c.column_name AS "column", c.udt_name AS udt` +
    `, c.is_nullable='YES' AS nullable, c.column_default AS "default"` +
    `, c.character_maximum_length AS "maxLength"` +
    `, col_description(format('%I.%I', c.table_schema, c.table_name)::regclass, c.ordinal_position) AS comment` +
    ` FROM information_schema.columns AS c` +
    ` WHERE c.table_schema=$1 AND c.table_name=$2` +
    ` ORDER BY c.ordinal_position`,
  params: [schemaName(), table],
});

export const sqlTableComment = (table: string) => ({
  sql: `SELECT obj_description(format('%I.%I', $1::text, $2::text)::regclass, 'pg_class') AS comment`,
  params: [schemaName(), table],
});

// - primary key and foreign keys (one row per column of the constraint)
export const sqlConstraints = (table: string) => ({
  sql:
    `SELECT con.conname AS name, con.contype AS kind, a.attname AS "column"` +
    `, rns.nspname AS "refSchema", rt.relname AS "refTable", ra.attname AS "refColumn"` +
    ` FROM pg_constraint AS con` +
    ` JOIN pg_class AS t ON t.oid=con.conrelid` +
    ` JOIN pg_namespace AS ns ON ns.oid=t.relnamespace` +
    ` CROSS JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS k(attnum, i)` +
    ` JOIN pg_attribute AS a ON a.attrelid=t.oid AND a.attnum=k.attnum` +
    ` LEFT JOIN pg_class AS rt ON rt.oid=con.confrelid` +
    ` LEFT JOIN pg_namespace AS rns ON rns.oid=rt.relnamespace` +
    ` LEFT JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS rk(attnum, i) ON rk.i=k.i` +
    ` LEFT JOIN pg_attribute AS ra ON ra.attrelid=con.confrelid AND ra.attnum=rk.attnum` +
    ` WHERE ns.nspname=$1 AND t.relname=$2 AND con.contype IN ('p', 'f')` +
    ` ORDER BY con.conname, k.i`,
  params: [schemaName(), table],
});
//#endregion

//#region ---------------- Read the database ----------------
// - models using a table
const modelsOf = (table: string) =>
  Object.values(models)
    .filter((m) => !m.dataSource && (m.table || m.id) === table)
    .map((m) => m.id);

/** Tables and views of the schema (w/o the "evol" tables of the app) */
export async function listTables(): Promise<DbTable[]> {
  const q = sqlTables();
  const rows = (await promiseQuery(q.sql, q.params, false)) as Omit<
    DbTable,
    "models"
  >[];
  return rows.map((r) => ({ ...r, models: modelsOf(r.table) }));
}

const getColumns = async (table: string) => {
  const q = sqlColumns(table);
  return (await promiseQuery(q.sql, q.params, false)) as DbColumn[];
};

/** Columns, keys and comments of a table */
export async function describeTable(table: string): Promise<DbTableInfo> {
  if (!isIdentifier(table) || table.startsWith("evol")) {
    throw new CoreError(`Invalid table: "${table}".`);
  }
  const tables = await listTables();
  const t = tables.find((x) => x.table === table);
  if (!t) {
    throw new CoreError(`Table not found: "${table}".`, 404);
  }
  const columns = await getColumns(table);
  const qc = sqlTableComment(table);
  const tc = (await promiseQuery(qc.sql, qc.params, true)) as {
    comment: string | null;
  } | null;
  const qk = sqlConstraints(table);
  const keys = (await promiseQuery(qk.sql, qk.params, false)) as {
    name: string;
    kind: "p" | "f";
    column: string;
    refSchema: string | null;
    refTable: string | null;
    refColumn: string | null;
  }[];

  const pKey = keys.filter((k) => k.kind === "p").map((k) => k.column);
  // - foreign keys of one column (to a table of the same schema)
  const fkCols: Record<string, number> = {};
  keys.forEach((k) => {
    if (k.kind === "f") fkCols[k.name] = (fkCols[k.name] || 0) + 1;
  });
  const foreignKeys: DbForeignKey[] = keys
    .filter(
      (k) =>
        k.kind === "f" &&
        fkCols[k.name] === 1 &&
        k.refSchema === schemaName() &&
        k.refTable &&
        k.refColumn,
    )
    .map((k) => ({
      column: k.column,
      refTable: k.refTable!,
      refColumn: k.refColumn!,
    }));

  const refColumns: Record<string, DbColumn[]> = {};
  for (const fk of foreignKeys) {
    if (!refColumns[fk.refTable]) {
      refColumns[fk.refTable] = await getColumns(fk.refTable);
    }
  }

  // - no foreign key: tables named after the column ("grape_id" → table
  //   "wine_grape" or "grape"), w/ a column "id"; or tables of values made
  //   by the app for its lov fields ("category" → table "wine_category")
  const guessedKeys: DbForeignKey[] = [];
  const names = new Set(tables.map((x) => x.table));
  for (const c of columns) {
    if (!ints.includes(c.udt) || pKey.includes(c.column)) continue;
    if (foreignKeys.some((fk) => fk.column === c.column)) continue;
    const columnsOf = async (t: string) =>
      (refColumns[t] ||= await getColumns(t));
    const base = /^(.+)_id$/i.exec(c.column)?.[1];
    const lovTable = `${table}_${c.column}`;
    let refTable: string | undefined;
    if (names.has(lovTable) && isLovTable(await columnsOf(lovTable))) {
      refTable = lovTable;
    } else if (base) {
      refTable = guessTables(table, base).find((n) => names.has(n));
    }
    if (!refTable) continue;
    if ((await columnsOf(refTable)).some((rc) => rc.column === "id")) {
      guessedKeys.push({ column: c.column, refTable, refColumn: "id" });
    }
  }

  return {
    table,
    type: t.type,
    readOnly: t.readOnly,
    comment: tc?.comment || null,
    columns,
    pKey,
    foreignKeys,
    guessedKeys,
    refColumns,
  };
}

// - tables a column "{base}_id" may point to
export const guessTables = (table: string, base: string) => [
  `${table}_${base}`,
  base,
  base + "s",
];

/** Table of values made by the app for a lov field (see sqlCreatePopulateLOV
 *  in ddl.ts): only "id", "name", and maybe "icon". Other tables w/ such a
 *  name may be unrelated (ex: "order_item" for a number "item" of "order") */
export const isLovTable = (cols: DbColumn[]) =>
  cols.some((c) => c.column === "id" && ints.includes(c.udt)) &&
  cols.some((c) => c.column === "name" && texts.includes(c.udt)) &&
  cols.every((c) => ["id", "name", "icon"].includes(c.column));

/** Model proposed for a table of the database */
export async function tableModel(table: string): Promise<TableModel> {
  return modelFromTable(await describeTable(table), models);
}
//#endregion

//#region ---------------- Model from the table ----------------
const ints = ["int2", "int4", "int8"];
const decimals = ["numeric", "float4", "float8"];
const texts = ["text", "varchar", "bpchar", "citext", "uuid", "name"];

// - type of field for a Postgres type ("" if the column can't be mapped)
const typeOfUdt = (udt: string): string => {
  if (ints.includes(udt)) return "integer";
  if (decimals.includes(udt)) return "decimal";
  if (texts.includes(udt)) return "text";
  switch (udt) {
    case "money":
      return "money";
    case "bool":
      return "boolean";
    case "date":
      return "date";
    case "timestamp":
    case "timestamptz":
      return "datetime";
    case "time":
    case "timetz":
      return "time";
    case "json":
    case "jsonb":
      return "json";
    case "bytea":
      return "";
  }
  return "text"; // - others (inet, interval...): shown as text
};

// - text columns named like their content
const nameHints: [RegExp, string][] = [
  [/(^|_)e?mail(_|$)/i, "email"],
  [/(^|_)(url|website|web|link|homepage|site)(_|$)/i, "url"],
  [/(^|_)colou?r(_|$)/i, "color"],
  [/(^|_)(image|img|photo|picture|avatar|pix|logo|thumbnail)(_|$)/i, "image"],
  [
    /(^|_)(description|notes?|comments?|summary|body|content|bio|details|remarks)(_|$)/i,
    "textmultiline",
  ],
];

const titleColumns = ["name", "title", "label", "full_name", "subject"];

/** "first_name" → "First name" */
export const humanize = (s: string) => {
  const t = s.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
};

/** Id of a field or model for a DB name ("First Name" → "first_name") */
export const toId = (s: string) => {
  let id = s
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!/^[a-z]/.test(id)) id = "f_" + id;
  return id.slice(0, 63);
};

// - first line of a comment (labels are short)
const shortComment = (c: string | null) =>
  c ? c.split("\n")[0].trim().slice(0, 60) : "";

const isTextUdt = (udt: string) => texts.includes(udt);

// - column shown for the records of a table in lists of values
const lovColumnOf = (cols: DbColumn[]) => {
  const textCols = cols.filter((c) => isTextUdt(c.udt));
  return (
    titleColumns
      .map((n) => textCols.find((c) => c.column.toLowerCase() === n))
      .find(Boolean) || textCols[0]
  )?.column;
};

const uniqueId = (id: string, used: Set<string>) => {
  let u = id;
  for (let i = 2; used.has(u); i++) u = id + "_" + i;
  used.add(u);
  return u;
};

/** Model for a table: one field per column (w/o the primary key and the
 *  system columns of the app); foreign keys become lists of values */
export function modelFromTable(
  info: DbTableInfo,
  otherModels: Record<string, Model> = {},
): TableModel {
  const warnings: string[] = [];
  const { table } = info;
  if (info.pKey.length !== 1) {
    throw new CoreError(
      info.pKey.length
        ? `Table "${table}" has a primary key on ${info.pKey.length} columns. Models need a primary key on one column.`
        : `Table "${table}" has no primary key. Models need a primary key on one column.`,
    );
  }
  const pKey = info.pKey[0];
  const pkCol = info.columns.find((c) => c.column === pKey);
  if (pkCol && !ints.includes(pkCol.udt)) {
    warnings.push(
      `The primary key "${pKey}" is of type "${pkCol.udt}": the app works best w/ integer ids.`,
    );
  }
  const readOnly = info.type === "view" || info.readOnly;
  if (readOnly) {
    warnings.push(
      `"${table}" is a view: its records can be read, not changed.`,
    );
  }

  const fkOf: Record<string, DbForeignKey> = {};
  info.foreignKeys.forEach((fk) => (fkOf[fk.column] = fk));
  const guessed: string[] = [];
  (info.guessedKeys || []).forEach((fk) => {
    if (!fkOf[fk.column]) fkOf[fk.column] = fk;
  });
  const isGuess = (fk: DbForeignKey) => !info.foreignKeys.includes(fk);
  const modelOfTable = (t: string) =>
    Object.values(otherModels).find(
      (m) => !m.dataSource && (m.table || m.id) === t,
    );

  const usedIds = new Set<string>();
  const fields: Field[] = [];
  const skipped: string[] = [];
  info.columns.forEach((c) => {
    if (c.column === pKey) return;
    if (sysColumns[c.column]) return; // - system columns (dates, owner...)
    if (!isIdentifier(c.column)) {
      warnings.push(
        `Column "${c.column}" is not mapped (only letters, numbers and "_" in the names of columns).`,
      );
      return;
    }
    const isArray = c.udt.startsWith("_");
    const type = typeOfUdt(isArray ? c.udt.slice(1) : c.udt);
    if (!type || (isArray && !arrayTypes.includes(type))) {
      skipped.push(`${c.column} (${c.udt})`);
      return;
    }
    const f: Field = {
      id: "",
      type: type as Field["type"],
      label: "",
      column: c.column,
    };
    let label = shortComment(c.comment);

    // - foreign key → list of values (the records of the other table)
    const fk = fkOf[c.column];
    if (fk && !isArray) {
      const om = modelOfTable(fk.refTable);
      const refCols = info.refColumns[fk.refTable] || [];
      // - lists of values join on the column "id" of the other table
      if (fk.refColumn !== "id" || type !== "integer") {
        warnings.push(
          `Column "${c.column}" points to "${fk.refTable}.${fk.refColumn}": shown as a number (lists of values need an integer key named "id").`,
        );
      } else if (om) {
        f.type = "lov";
        f.object = om.id;
        f.lovTable = om.table || om.id;
        const tf = om.fields.find((x) => x.id === om.titleField);
        if (tf?.column) f.lovColumn = tf.column;
      } else {
        const lovCol = lovColumnOf(refCols);
        if (lovCol) {
          f.type = "lov";
          f.lovTable = fk.refTable;
          f.lovColumn = lovCol;
        } else {
          warnings.push(
            `Column "${c.column}" points to "${fk.refTable}", which has no text column to show: shown as a number.`,
          );
        }
      }
      if (f.type === "lov" && !label) {
        label = humanize(c.column.replace(/_id$/i, "")) || humanize(c.column);
      }
      if (f.type === "lov" && isGuess(fk)) {
        guessed.push(`${c.column} → ${fk.refTable}`);
      }
    }

    if (f.type === "text") {
      const hint = nameHints.find(([re]) => re.test(c.column));
      if (hint && !(isArray && !arrayTypes.includes(hint[1]))) {
        f.type = hint[1] as Field["type"];
      }
    }
    if (isArray) f.isArray = true;

    f.id = uniqueId(toId(c.column), usedIds);
    f.label = label || humanize(c.column);
    if (!c.nullable && c.default === null && !readOnly) f.required = true;
    if (c.maxLength && f.type === "text") f.maxLength = c.maxLength;
    if (readOnly) f.readOnly = true;
    fields.push(f);
  });
  if (guessed.length) {
    warnings.push(
      `Lists of values guessed from the names of the columns (no foreign keys): ${guessed.join(", ")}.`,
    );
  }
  if (skipped.length) {
    warnings.push(
      `Columns not mapped (type not supported): ${skipped.join(", ")}.`,
    );
  }
  if (!fields.length) {
    throw new CoreError(`Table "${table}" has no columns to map.`);
  }

  // - title: a column named like a title, or the first text column
  const titleF =
    titleColumns
      .map((n) => fields.find((f) => f.type === "text" && f.column === n))
      .find(Boolean) ||
    fields.find((f) => f.type === "text") ||
    fields[0];
  let nbInMany = 0;
  fields.forEach((f) => {
    const big = ["textmultiline", "markdown", "json", "html"].includes(
      f.type as string,
    );
    if ((f === titleF || !big) && nbInMany < 6) {
      f.inMany = true;
      nbInMany++;
    }
    if (f === titleF || f.type === "email") f.inSearch = true;
    if (big) f.height = 4;
  });
  // - the title first
  fields.splice(fields.indexOf(titleF), 1);
  fields.unshift(titleF);

  const id = uniqueId(toId(table), new Set(Object.keys(otherModels)));
  const plural = humanize(table).toLowerCase();
  const name = plural.endsWith("ies")
    ? plural.slice(0, -3) + "y"
    : plural.endsWith("s") && !plural.endsWith("ss")
      ? plural.slice(0, -1)
      : plural;
  const model: Model = {
    id,
    title: shortComment(info.comment) || humanize(table),
    name,
    namePlural: plural === name ? plural + "s" : plural,
    icon: "doc/model.svg",
    active: true,
    table,
    pKey,
    titleField: titleF.id,
    fields,
    // - one panel: big fields (long text, json) on the whole width, the
    //   others side by side
    layout: [
      {
        id: "g1",
        type: "panel",
        label: name.charAt(0).toUpperCase() + name.slice(1),
        fields: fields.map((f) => {
          const big = ["textmultiline", "markdown", "json", "html"].includes(
            f.type as string,
          );
          return big ? f.id : { id: f.id, width: 6 };
        }),
      },
    ],
  } as Model;
  return { model, warnings };
}
//#endregion

export default { listTables, describeTable, tableModel, modelFromTable };
