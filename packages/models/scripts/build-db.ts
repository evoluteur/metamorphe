/*!
 *  Methods to create postgres schema and tables from models.
 *
 *  https://github.com/evoluteur/evolutility-models
 *  (c) 2026 Olivier Giulieri
 */

import fs from "fs";
import { createRequire } from "module";
import { models, prepModels } from "./model-manager.ts";
import { makeDirectoryPath, splash } from "./utils.ts";
import { FieldType as ft } from "./types.ts";
import * as data from "../data/all_data.js";
import { config } from "../config.ts";
import { fieldIsArray } from "./dico.ts";
import { FieldType, type FieldDB as Field, type Model } from "./types.ts";

const schema = config.schema ? '"' + config.schema + '"' : "";
// - owner of the schema: the user of the connection string (default: postgres)
const dbuser = (() => {
  try {
    return (
      decodeURIComponent(new URL(config.connectionString).username) ||
      "postgres"
    );
  } catch {
    return "postgres";
  }
})();
const sqlFile = true;

const require = createRequire(import.meta.url);
const { version } = require("../package.json") as { version: string };

prepModels();

const noTZ = " without time zone";
const ft_postgreSQL: Record<string, string> = {
  [ft.text]: "text",
  [ft.textmultiline]: "text",
  [ft.boolean]: "boolean",
  [ft.integer]: "integer",
  [ft.decimal]: "double precision",
  [ft.money]: "money",
  [ft.date]: "date",
  [ft.datetime]: "timestamp" + noTZ,
  [ft.time]: "time" + noTZ,
  [ft.lov]: "integer",
  [ft.list]: "integer[]",
  [ft.html]: "text",
  [ft.markdown]: "text",
  [ft.email]: "text",
  [ft.image]: "text",
  [ft.document]: "text",
  [ft.url]: "text",
  [ft.color]: "text",
  [ft.json]: "json",
};

// - column type (ex: "text", or "text[]" for many values w/ isArray)
const pgType = (f: Field): string =>
  (ft_postgreSQL[f.type] || "text") + (fieldIsArray(f) ? "[]" : "");

// - Postgres array literal for many values (ex: ARRAY['a','b']::text[])
const sqlArray = (f: Field, v: unknown): string => {
  if (!Array.isArray(v) || v.length === 0) {
    return "null";
  }
  const items = v.map((item) =>
    typeof item === "number" ? String(item) : stringValue(String(item)),
  );
  return `ARRAY[${items.join(",")}]::${pgType(f)}`;
};

const sysColumns: Record<string, boolean> = {
  created_at: true,
  updated_at: true,
  created_by: true,
  updated_by: true,
  deleted_at: true,
};

const schemaDot = schema ? schema + "." : "";

type DataRow = Record<string, unknown>;

const stringValue = (v: string | null | undefined): string =>
  v ? "'" + v.replace(/'/g, "''") + "'" : "NULL";

const lovTable = (f: Field, tableName: string): string =>
  f.lovTable ? f.lovTable : tableName + "_" + f.id;

const lovTableWithSchema = (f: Field, tableName: string): string =>
  `${schemaDot}"${lovTable(f, tableName)}"`;

const sqlInsert = (
  tableNameSchema: string,
  m: Model,
  rows: DataRow[],
): string => {
  const pKey = m.pKey ?? "id";
  const fieldsH = m.fieldsH ?? {};
  let sqlData = "";
  let maxId = -1;

  if (rows?.length) {
    let prevCols = "";
    rows.forEach((row) => {
      const ns: string[] = [];
      const vs: unknown[] = [];
      if (row[pKey]) {
        ns.push(pKey);
        vs.push(row[pKey]);
        if ((row[pKey] as number) > maxId) {
          maxId = row[pKey] as number;
        }
      }
      for (const fid in row) {
        const f = fieldsH[fid];
        if (f && fid !== pKey) {
          let v = row[fid];
          if (v !== null) {
            ns.push(`"${f.column || f.id}"`);
            if (fieldIsArray(f)) {
              v = sqlArray(f, v);
            } else if (f.type === ft.lov) {
              v = v || null;
            } else if (f.type === ft.list) {
              if (Array.isArray(v)) {
                v = `'{${v.join(",")}}'`;
              } else {
                v = "null";
              }
            } else if (f.type === ft.json) {
              v = typeof v === "string" ? `'${v}'` : `'${JSON.stringify(v)}'`;
            } else if (typeof v === "string") {
              v = stringValue(v);
            }
            vs.push(v);
          }
        }
      }
      const curCols = ns.join(",");
      if (curCols === prevCols) {
        sqlData += ",";
      } else {
        sqlData +=
          (prevCols ? ";\n" : "\n") +
          `INSERT INTO ${tableNameSchema}(${curCols}) VALUES`;
        prevCols = curCols;
      }
      sqlData += "\n(" + vs.join(",") + ")";
    });
    sqlData += ";\n";

    if (maxId > 0) {
      maxId++;
      sqlData += `\nALTER SEQUENCE ${schemaDot}"${m.table}_${pKey}_seq" RESTART WITH ${maxId};\n`;
    }
  }
  return sqlData;
};

const sqlCreatePopulateLOV = (
  f: Field,
  tableName: string,
  lovIncluded: string[],
): string => {
  const t = lovTableWithSchema(f, tableName);
  const icons = f.lovIcon || false;
  let sql = "";
  let maxId = -1;

  if (lovIncluded.indexOf(t) < 0) {
    sql =
      "\nCREATE TABLE IF NOT EXISTS " +
      t +
      "(\n id serial primary key,\n" +
      " name text NOT NULL" +
      (icons ? ",\n icon text" : "") +
      "\n);\n\n";

    const insertSQL = `INSERT INTO ${t}(id, name${icons ? ", icon" : ""}) VALUES `;
    if (f.list) {
      sql += insertSQL;
      sql +=
        (f.list as DataRow[])
          .map((item) => {
            if (item.id && (item.id as number) > maxId) {
              maxId = item.id as number;
            }
            let txt = "(" + item.id + "," + stringValue(item.text as string);
            txt += icons ? ",'" + (item.icon || "") + "')" : ")";
            return txt;
          })
          .join(",\n") + ";\n\n";
      const tBase = lovTable(f, tableName);
      if (maxId) {
        maxId++;
        sql += `ALTER SEQUENCE ${schemaDot}"${tBase}_id_seq" RESTART WITH ${maxId};\n\n`;
      }
    }
    lovIncluded.push(t);
  }
  return sql;
};

const sqlSchemaWithData = (): { sql: string; sqlData: string } => {
  let sql = "\nSET TIMEZONE='America/Los_angeles';\n\n";
  if (schema) {
    sql += `CREATE SCHEMA ${schema} AUTHORIZATION "${dbuser}";\n\n`;
  }
  let sqlData = "";
  if (config.wTimestamp) {
    sql += `CREATE OR REPLACE FUNCTION ${schemaDot}updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
    NEW.${config.updatedDateColumn} = now();
RETURN NEW;
  END;

$$;

`;
  }
  for (const mid in models) {
    // - no table for models whose records are the models (Designer)
    if (models[mid].dataSource) continue;
    const sqls = sqlModel(mid);
    sql += sqls[0];
    sqlData += sqls[1];
  }
  return { sql, sqlData };
};

const sqlComment = (
  target: string,
  targetName: string,
  targetId: string | undefined,
): string =>
  `COMMENT ON ${target} ${targetName} IS '` +
  (targetId ? targetId.replace(/'/g, "") : "") +
  "';\n";

const sqlIndex = (index: string, table: string, column: string): string =>
  `CREATE INDEX idx_${index} ON ${table} USING btree (${column});\n`;

const sqlModel = (mid: string): [string, string] => {
  const m = models[mid];
  const pKey = m.pKey ?? "id";
  const { fields } = m;
  const tableName = m.table || m.id;
  const tableNameSchema = `${schemaDot}"${tableName}"`;
  const fieldsAttr: Record<string, boolean> = {};
  const colDefs: string[] = [pKey + " serial primary key"];
  let sql: string;
  let sql0: string;
  let sqlIdx = "";
  let sqlData = "";
  let sqlComments = "";

  fields.forEach((f) => {
    if (
      f.column &&
      f.column !== pKey &&
      f.type !== FieldType.formula &&
      !fieldsAttr[f.column]
    ) {
      fieldsAttr[f.column] = true;
      if (!sysColumns[f.column]) {
        const fcolumn = `"${f.column}"`;
        sql0 = ` ${fcolumn} ${pgType(f)}`;
        if (f.type === ft.lov) {
          // - (no foreign key for a list of ids)
          if (f.deleteTrigger && !fieldIsArray(f)) {
            sql0 += ` NOT NULL REFERENCES ${schemaDot}"${f.lovTable}"(id) ON DELETE CASCADE`;
          }
          const idx = sqlIndex(
            tableName + "_" + f.column.toLowerCase(),
            tableNameSchema,
            fcolumn,
          );
          // - a list of ids: GIN (for "= ANY" and "&&")
          sqlIdx += fieldIsArray(f)
            ? idx.replace("USING btree", "USING gin")
            : idx;
        } else {
          if (f.required) {
            sql0 += " not null";
          }
          // - default value of the column (ex: true, 1, 'viewer'), not for
          // - many values
          const dv: unknown =
            f.type === ft.list || fieldIsArray(f) ? undefined : f.defaultValue;
          if (typeof dv === "number" || typeof dv === "boolean") {
            sql0 += ` DEFAULT ${dv}`;
          } else if (typeof dv === "string" && dv !== "") {
            sql0 += ` DEFAULT ${stringValue(dv)}`;
          }
        }
        colDefs.push(sql0);
        if (f.label) {
          sqlComments += sqlComment(
            "COLUMN",
            `${tableNameSchema}.${fcolumn}`,
            f.label,
          );
        }
      }
    }
  });

  if (config.wTimestamp) {
    colDefs.push(
      ` ${config.createdDateColumn} timestamp ${noTZ} DEFAULT timezone('utc'::text, now())`,
      ` ${config.updatedDateColumn} timestamp ${noTZ} DEFAULT timezone('utc'::text, now())`,
    );
  }
  if (config.wWhoIs) {
    colDefs.push(" created_by integer", " updated_by integer");
  }
  // - who can see the record: private (owner), managed, public
  if (config.wVisibility && config.wWhoIs) {
    colDefs.push(
      " visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))",
    );
  }
  // - soft delete: date the record was deleted (the record stays)
  if (m.softDelete) {
    colDefs.push(` deleted_at timestamp ${noTZ}`);
  }

  sql =
    "\nCREATE TABLE " +
    tableNameSchema +
    "(\n" +
    colDefs.join(",\n") +
    "\n);\n";
  sql += sqlIdx;

  if (config.wTimestamp) {
    sql +=
      "\nCREATE TRIGGER tr_u_" +
      tableName +
      " BEFORE UPDATE ON " +
      `${schemaDot}${tableName}` +
      " FOR EACH ROW EXECUTE PROCEDURE " +
      schemaDot +
      "updated_at();\n";
  }

  sql += sqlComment("TABLE", tableNameSchema, m.title || m.label || m.table);
  sql += sqlComments;

  const allData = data as Record<string, DataRow[]>;
  if (allData[mid]) {
    sqlData += sqlInsert(tableNameSchema, m, allData[mid]);
    // - demo data: everyone can see it
    if (config.wVisibility && config.wWhoIs) {
      sqlData += `UPDATE ${tableNameSchema} SET visibility='public';\n`;
    }
  }

  // - lists of values w/ their own table (not the table of a model, ex:
  // - "evol_user" of the model "user")
  const modelTables = new Set(
    Object.values(models).map((x) => x.table || x.id),
  );
  const lovFields = fields.filter(
    (f) =>
      (f.type === ft.lov || f.type === ft.list) &&
      !f.object &&
      !(f.lovTable && modelTables.has(f.lovTable)),
  );
  const lovIncluded: string[] = [];
  lovFields.forEach((f) => {
    sql += sqlCreatePopulateLOV(f, tableName, lovIncluded);
  });
  console.log(sql);

  return [sql, sqlData];
};

const logToFile = (sql: string, isData: boolean): void => {
  if (sqlFile) {
    const d = new Date();
    const fId = d.toISOString().replace(/:/g, "");
    const action = isData ? "populate" : "create";
    const fileName = `${isData ? "002_seed_data" : "001_create_db"}_${fId}.sql`;
    const header = `/*
  SQL Script to ${action} database on PostgreSQL.
  Generated on ${d.toLocaleString().replace(", ", " at ")}.
  Generated by Metamorphe (@metamorphe/models v${version})
*/\n`;
    fs.writeFileSync("dist/sql/" + fileName, header + sql);
  }
};

const createSchema = (): void => {
  const { sql, sqlData } = sqlSchemaWithData();
  makeDirectoryPath("dist/sql");
  logToFile(sql, false);
  logToFile(sqlData, true);
};

splash();
createSchema();
