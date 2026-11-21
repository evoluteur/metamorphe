/*
    Create DB models from full models
    https://github.com/evoluteur/evolutility-models
    (c) 2023 Olivier Giulieri
*/
import { logTask, writeFileSync } from "./js";
import * as models from "../models/models-ui/all_models.js";

logTask("DB-dico-data", models);

const sqlBool = (b) => (b ? "true" : "false");
const sqlString = (s, vDefault, wrapper = "'") =>
  wrapper + (s ? s?.replace(/'/gi, "''") : vDefault || "") + wrapper;

const fType = {
  text: 1,
  textmultiline: 2,
  boolean: 3,
  decimal: 4,
  money: 5,
  integer: 6,
  date: 7,
  time: 8,
  dateTime: 9,
  image: 10,
  lov: 11,
  email: 12,
  url: 13,
  list: 14,
  JSON: 15,
};
const ft = (t) => {
  const ft = fType[t];
  if (ft) {
    return ft;
  }
  return 1;
};

let sql = "";

Object.keys(models).forEach((mid, idx) => {
  const mObj = models.object;
  console.log("mObj", mObj);
  const m = models[mid];
  const oid = m.oid || idx + 200;
  sql += `\n/*
  -------------- MODEL ${mid} --------------
*/\n`;
  console.log(mid);
  // TODO: worlds
  sql += `INSERT INTO evol_object(id,
    ${mObj.fields
      ?.map((f) => `"${sqlString(f.column, f.id?.toLowerCase(), '"')}"`)
      .join(", ")}) VALUES
  (${oid}, ${mObj.fields
    ?.map((f) => {
      const ft = f.type;
      const v = m[f.id];
      if (ft === "boolean") {
        sqlBool(v);
      }
      return sqlString(v);
    })
    .join(", ")});\n`;

  sql += m.fields
    .map((f, idx) => {
      return `INSERT INTO evol_field( label,labelshort,
    "type_id",
    dbcolumn,fid,object_id,"position",
    "width",
    "required",
    format, height, help, inmany, insearch,
    lovcolumn,
    lovicon,
    lovtable,
    readonly,
    regexp,
    maxlength,
    maxvalue,
    minlength,
    minvalue,
    nocharts,nostats,noFilters
    ) VALUES
    ( '${sqlString(f.label)}','${sqlString(f.labelShort)}',
    ${fType[f.type] || 1},
    '${f.column || "c" + f.fid}','${f.id}',${oid},${(idx + 1) * 10},
    ${f.width || 100},
    ${sqlBool(f.required)},
    '${sqlString(f.format)}',${f.height || 1},'${sqlString(f.help)}',${sqlBool(
      f.inMany,
    )},${sqlBool(f.inSearch)},
    '${f.lovColumn || ""}',
    '${f.lovIcon || ""}',
    '${f.lovTable || ""}',
    ${sqlBool(f.readOnly)},
    '${f.regExp || ""}',
    ${f.maxLength || "null"},
    ${f.maxValue || "null"},
    ${f.minLength || "null"},
    ${f.minValue || "null"},
    ${sqlBool(f.noCharts)},
    ${sqlBool(f.noStats)},
    ${sqlBool(f.noFilters)}
    );`;
    })
    .join("\n");
  sql += "\n\n";

  sql += m.groups
    ?.map((g, idx) => {
      return `INSERT INTO evol_field_group(
  label,
  type_id,
  object_id,
  position,
  width,
  readOnly,
  css,
  help,
  header,
  footer,
  description,
  fields
) VALUES
( '${sqlString(g.label)}',
    1,${oid},${g.position || (idx + 1) * 10},
    ${g.width || 100},
    ${sqlBool(g.readOnly)},
    '${g.css || ""}',
    '${sqlString(g.help)}','${sqlString(g.header)}','${sqlString(
      g.footer,
    )}','${sqlString(g.description)}',
      ${JSON.stringify(g.fields)}
    );`;
    })
    .join("\n");
  sql += "\n\n";

  sql += m.collections
    ?.map(
      (c, idx) => `INSERT INTO evol_object_collec(label, object_id, cid,
  "table",entity, description,
  readonly,help,header,footer,
  dbcolumn,
  position
) VALUES (
  '${sqlString(c.label || c.title)}',${oid},${c.cid},
  '${c.table || mid}', '${mid}','${sqlString(c.description)}',
  ${sqlBool(c.readOnly)},'${sqlString(c.help)}','${sqlString(
    c.header,
  )}','${sqlString(c.footer)}',
  1,
  ${c.dbcolumn},
  ${c.position || (idx + 1) * 10}
);
\n`,
    )
    .join("\n");
  sql += "\n\n";
});

writeFileSync("dist/sql/evol-db-dico-data.sql", sql, true);
