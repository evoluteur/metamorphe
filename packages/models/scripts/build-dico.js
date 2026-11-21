/*
    Populate DB models (designer) from JSON models
    https://github.com/evoluteur/evolutility-models
    (c) 2026 Olivier Giulieri
*/

import * as models from "../models/all_models.js";
import { makeDirectory, writeFile } from "./helpers.js";
import { config } from "../config.js";

const schema = config.schema ? '"' + config.schema + '".' : "";

const logTask = (modelType, models) => {
  const nbModels = Object.keys(models).length;
  console.log(
    `Generating ${nbModels} ${modelType}-models:`,
    // `Evolutility-models v.${pkg.version}\nGenerating ${nbModels} ${modelType}-models:`
  );
};
logTask("DB-dico-data", models);

const sqlBool = (b) => (b ? "true" : "false");
const sqlString = (s, vDefault = "", wrapper = "'") =>
  wrapper +
  (s && s.length ? s?.replace(/'/gi, "''") : vDefault || "") +
  wrapper;

const fTypeField = models.field.fields.filter((f) => f.id === "type")?.[0];
const fieldTypesMap = {};
fTypeField.list?.forEach((t) => (fieldTypesMap[t.text.toLowerCase()] = t.id));

let sql = "";
// TODO: real data
const worldsMap = {
  organizer: 1,
  music: 2,
  test: 3,
  designer: 4,
  social: 5,
  zodiac: 6,
};

const objectFields = models.object.fields;
const fieldFields = models.field.fields.filter(
  (f) => f.id !== "defaultValue" && f.column !== "dep_field_id",
);

const modelIDs = Object.keys(models);
const columnName = (f) => sqlString(f.column, f.id?.toLowerCase(), '"');
modelIDs.forEach((mid, idx) => {
  const m = models[mid];
  const oid = m.oid || idx + 200;

  const columnValue = (f, data) => {
    const ft = f.type;
    let v = data[f.id] || null;
    if (f.id === "fid") {
      v = data.id;
    }
    if (f.column === "object_id" || f.column === "cid") {
      return oid;
    }
    if (f.column === "entity") {
      return sqlString(m.id);
    }
    if (f.id === "type" && f.type === "lov") {
      return fieldTypesMap[v] || 1;
    }
    if (f.column === "world_id") {
      return worldsMap[v] || 5;
    }
    if (!v && f.column === "title") {
      return sqlString(data.label);
    }
    if (ft === "boolean") {
      return sqlBool(v);
    }
    if (ft === "integer" || ft === "decimal" || ft === "money") {
      return v === undefined ? "null" : v || 0;
    }
    if (ft === "json") {
      return "'" + JSON.stringify(v) + "'";
    }

    return v === null || v === undefined ? "null" : sqlString(v);
  };

  sql += `\n/*
  -------------- MODEL ${mid} --------------
*/\n`;
  console.log(mid);
  // TODO: worlds
  sql += `INSERT INTO ${schema}evol_object(
    id, ${objectFields?.map(columnName).join(", ")}
  ) VALUES (
    ${oid}, ${objectFields?.map((f) => columnValue(f, m)).join(", ")});\n\n`;

  sql += `INSERT INTO ${schema}evol_field(
    ${fieldFields?.map(columnName).join(", ")}
   ) VALUES `;
  sql += m.fields
    .map((mf) => {
      return `(${fieldFields?.map((f) => columnValue(f, mf)).join(", ")})`;
    })
    .join(",\n");
  sql += ";\n\n";

  if (m?.groups) {
    sql += `INSERT INTO ${schema}evol_object_group(
    label,
    type_id,
    object_id,
    position, width,
    header, footer,
    description,
    fields
  ) VALUES `;
    sql += m.groups
      ?.map((g, idx) => {
        return `(${sqlString(g.label)},
          1, ${oid}, ${g.position || (idx + 1) * 10},
          ${g.width || 100},
          ${sqlString(g.header)}, ${sqlString(g.footer)}, ${sqlString(
            g.description,
          )},
            '${JSON.stringify(g.fields)}'
          )`;
      })
      .join(",\n");
    sql += ";\n\n";
  }

  if (m.collections && m.collections.length) {
    sql += `INSERT INTO ${schema}evol_object_collec(label, object_id, cid,
      "table", entity, description,
      readonly, help, header, footer,
      dbcolumn, position
    ) VALUES `;

    sql += m.collections
      ?.map(
        (c, idx) => `(
  ${sqlString(c.label || c.title)}, ${oid}, '${c.cid || c.id}',
  '${c.table || mid}', '${mid}',${sqlString(c.description)},
  ${sqlBool(c.readOnly)},${sqlString(c.help)},${sqlString(
    c.header,
  )},${sqlString(c.footer)},
  1,
  ${c.dbcolumn || c.column},
  ${c.position || (idx + 1) * 10}
)`,
      )
      .join(",\n");
    sql += ";\n\n";
  }
});
makeDirectory("dist");
makeDirectory("dist/db");
makeDirectory("dist/db/sql");
writeFile("dist/db/sql/evol-db-dico-data.sql", sql, true);
