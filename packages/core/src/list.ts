/*!
 * @metamorphe/core :: list.ts
 * Lists of records w/ filters, search, sort and pagination...
 */

import dico, { fieldTypes as ft } from "./dico.ts";
import { getModel } from "./model-manager.ts";
import { sqlCollecLink } from "./collec-link.ts";
import sqls, {
  likeEscape,
  likeContains,
  pageParam,
  pageSizeParam,
} from "./sql-select.ts";
import { promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import config from "./config.ts";
import {
  isVisibility,
  sqlVisibility,
  viewerOf,
  withVisibility,
  type Viewer,
} from "./visibility.ts";
import { anonymizeRecords } from "./pii.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import { sqlHiddenObjects } from "./model-access.ts";
import { sqlTagFilter } from "./tags.ts";
import { sysFilterField } from "./sys-filters.ts";
import type { Field, Model } from "./types.ts";
import type { Role } from "./roles.ts";

const schema = '"' + (config.schema || "metamorphe") + '"';

// - build the header row for CSV export
const fieldId = (f: Field) =>
  (config.csvHeader || "label") === "label" ? f.label || f.id : f.id;
const sqlOperators: Record<string, string> = {
  eq: "=",
  ne: "<>",
  gt: ">",
  lt: "<",
  gte: ">=",
  lte: "<=",
  ct: " ILIKE ",
  sw: " ILIKE ",
  fw: " ILIKE ",
  nct: " ILIKE ",
  in: " IN ",
  0: "=",
  1: "=",
  null: " IS ",
  nn: " IS ",
  // - between ("bw.from,to"): from included, to excluded (ranges of charts)
  bw: " BETWEEN ",
  // - between ("bt.from,to"): both included (advanced filters)
  bt: " BETWEEN ",
};

// - header row of the CSV export (field ids or labels, see config.csvHeader)
export function csvHeader(fields: Field[]) {
  const h: Record<string, string> = { id: "ID" };

  fields.forEach((f) => {
    if (f.type === ft.lov) {
      h[f.id] = fieldId(f) + " ID";
      h[f.id + "_txt"] = fieldId(f);
    } else {
      h[f.id] = fieldId(f);
    }
  });
  return h;
}

// - text of a field w/ many values (isArray), for "contains" and search
const arrayText = (f: Field, alias = "t1") =>
  `array_to_string(${alias}."${f.column}", ' ')`;

// - SQL condition on a field w/ many values (isArray), values are pushed to sqlParams
// - eq/ne: one of the values is (or none is) the value, ct/nct/sw/fw: on the values text,
// - null/nn: no values (null or empty list) / some values
export function sqlArrayFilter(
  f: Field,
  cond: string,
  value: string,
  sqlParams: unknown[],
  // - alias of the table (t1: the records; else: rows of a collection)
  alias = "t1",
): string | null {
  const col = `${alias}."${f.column}"`;
  const isEmpty = `(${col} IS NULL OR cardinality(${col})=0)`;
  const param = (v: unknown) => {
    sqlParams.push(v);
    return "$" + sqlParams.length;
  };
  switch (cond) {
    case "null":
      return isEmpty;
    case "nn":
      return `NOT ${isEmpty}`;
    case "in": {
      // - lov w/ many values: one of the ids is in the list (overlap)
      if (f.type !== ft.lov) return null;
      const ids = value
        .split(",")
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n));
      if (!ids.length) return null;
      return `${col} && ${param(ids)}::integer[]`;
    }
    case "eq":
    case "ne": {
      const isText =
        f.type !== ft.int &&
        f.type !== ft.dec &&
        f.type !== ft.date &&
        f.type !== ft.lov;
      const w = isText
        ? `LOWER(${param(value)}) = ANY(SELECT LOWER(x) FROM unnest(${col}) AS x)`
        : `${param(value)} = ANY(${col})`;
      return cond === "eq" ? w : `NOT COALESCE(${w}, false)`;
    }
    case "ct":
      return `${arrayText(f, alias)} ILIKE ${param(likeContains(value))}`;
    case "nct":
      return `NOT COALESCE(${arrayText(f, alias)} ILIKE ${param(likeContains(value))}, false)`;
    case "sw":
      return `${arrayText(f, alias)} ILIKE ${param(likeEscape(value) + "%")}`;
    case "fw":
      return `${arrayText(f, alias)} ILIKE ${param("%" + likeEscape(value))}`;
    default:
      return null;
  }
}

// - SQL condition of a filter on a field ("gt.3", "in.1,2", "null"...), added
// - to sqlWs (values pushed to sqlParams); alias: the table of the field (t1:
// - the records, else: the rows of a collection)
function sqlFieldFilter(
  f: Field,
  qVal: string,
  sqlParams: unknown[],
  sqlWs: string[],
  alias = "t1",
): void {
  const dot = qVal.indexOf(".");
  const cond = dot > -1 ? qVal.slice(0, dot) : qVal;
  const cs = [cond, dot > -1 ? qVal.slice(dot + 1) : ""];
  if (cond) {
    if (cond === "bw" || cond === "bt") {
      // - between: from included, to excluded ("bw") or included ("bt")
      //   (numbers and dates)
      const [from, to] = cs[1].split(",");
      if (
        from &&
        to &&
        !dico.fieldIsArray(f) &&
        (dico.fieldIsNumber(f) || dico.fieldIsDateOrTime(f))
      ) {
        sqlParams.push(from, to);
        const c = `${alias}."${f.column}"`;
        sqlWs.push(
          `${c}>=$${sqlParams.length - 1} AND ${c}${cond === "bt" ? "<=" : "<"}$${sqlParams.length}`,
        );
      }
    } else if (sqlOperators[cond] && dico.fieldIsArray(f)) {
      const w = sqlArrayFilter(f, cond, cs[1], sqlParams, alias);
      if (w) {
        sqlWs.push(w);
      } else {
        console.log('Invalid condition "' + cond + '" for a list of values');
      }
    } else if (sqlOperators[cond]) {
      if ((cond === "eq" || cond === "ne") && dico.fieldIsText(f)) {
        if (cs[1] === "null") {
          if (cond === "eq") {
            sqlWs.push(" " + alias + '."' + f.column + '" IS NULL');
          } else {
            sqlWs.push(" " + alias + '."' + f.column + '" IS NOT NULL');
          }
        } else {
          sqlParams.push(cs[1]);
          if (
            f.type === ft.text ||
            f.type === ft.textml ||
            f.type === ft.html ||
            f.type === ft.md
          ) {
            sqlWs.push(
              "LOWER(" +
                alias +
                '."' +
                f.column +
                '")' +
                sqlOperators[cond] +
                "LOWER($" +
                sqlParams.length +
                ")",
            );
          } else {
            sqlWs.push(
              `${alias}."${f.column}"${sqlOperators[cond]}$${sqlParams.length}`,
            );
          }
        }
      } else {
        let w = alias + '."' + f.column + '"' + sqlOperators[cond];
        if (
          cond === "in" &&
          (f.type === ft.lov || f.type === ft.list || f.type === ft.int)
        ) {
          // - in list (integers: only numbers, ex: ids)
          const items = cs[1]
            .split(",")
            .filter((li) => f.type !== ft.int || /^-?\d+$/.test(li));
          if (items.length) {
            sqlWs.push(
              w +
                "(" +
                items
                  .map((li) => {
                    sqlParams.push(li);
                    return "$" + sqlParams.length;
                  })
                  .join(",") +
                ")",
            );
          }
        } else if (cond === "0") {
          // - false
          sqlWs.push(
            "(" + w + "false OR " + alias + '."' + f.column + '" IS NULL)',
          );
        } else if (cond === "1") {
          // - true
          sqlWs.push(w + "true");
        } else if (cond === "nn") {
          // - not empty
          sqlWs.push(" NOT " + w + "NULL");
        } else if (cond === "null") {
          // - empty
          sqlWs.push(w + "NULL");
        } else {
          if (cond === "nct") {
            // not contains
            sqlParams.push(likeContains(cs[1]));
            sqlWs.push(` NOT ${w}$${sqlParams.length}`);
          } else {
            if (cond === "sw") {
              // - start with
              sqlParams.push(likeEscape(cs[1]) + "%");
            } else if (cond === "fw") {
              // - finishes with
              sqlParams.push("%" + likeEscape(cs[1]));
            } else if (cond === "ct") {
              // - contains
              sqlParams.push(likeContains(cs[1]));
            } else {
              sqlParams.push(cs[1]);
            }
            sqlWs.push(w + "$" + sqlParams.length);
          }
        }
      }
    } else {
      console.log('Invalid condition "' + cond + '"');
    }
  }
}

// - filter on a field of the rows of a collection ("{collecId}.{fieldId}"):
// - the records w/ at least one row (visible to the viewer, not deleted)
// - matching the condition (null if the collection or field is unknown)
export function sqlCollecFilter(
  m: Model,
  key: string,
  qVal: string,
  sqlParams: unknown[],
  viewer: Viewer | undefined,
  idx = 1,
): string | null {
  const dot = key.indexOf(".");
  const c = m.collecsH?.[key.slice(0, dot)];
  const cm = c?.object ? getModel(c.object) : null;
  const f = cm?.fieldsH?.[key.slice(dot + 1)];
  // - no filters on personal information (pii): they would tell the values
  if (!c?.table || !c.column || !cm || cm.dataSource || !f || f.pii) {
    return null;
  }
  const alias = "cf" + idx;
  const conds: string[] = [];
  sqlFieldFilter(f, qVal, sqlParams, conds, alias);
  if (!conds.length) return null;
  const vis = sqlVisibility(viewer, sqlParams, alias);
  if (vis) conds.push(vis);
  const del = sqlNotDeleted(cm, alias);
  if (del) conds.push(del);
  return (
    `EXISTS (SELECT 1 FROM ${schema}."${c.table}" AS ${alias}` +
    ` WHERE ${sqlCollecLink(c, alias, "t1." + m.pKey)} AND ${conds.join(" AND ")})`
  );
}

// - SQL of a filter on a field of the record a lov field points to
// - ("wine.type=in.1": the tastings of red wines), as "EXISTS (...)"; null if
// - the key is not a lov field (one value) to an object w/ a table, or the
// - field of that object is unknown (or pii)
export function sqlLovFilter(
  m: Model,
  key: string,
  qVal: string,
  sqlParams: unknown[],
  viewer: Viewer | undefined,
  idx = 1,
): string | null {
  const dot = key.indexOf(".");
  const f = m.fieldsH?.[key.slice(0, dot)];
  if (!f || f.type !== ft.lov || dico.fieldIsArray(f) || !f.object) {
    return null;
  }
  const om = getModel(f.object);
  const of = om?.fieldsH?.[key.slice(dot + 1)];
  // - no filters on personal information (pii): they would tell the values
  if (!om || om.dataSource || !om.table || !of || of.pii || !of.column) {
    return null;
  }
  const alias = "lf" + idx;
  const conds: string[] = [];
  sqlFieldFilter(of, qVal, sqlParams, conds, alias);
  if (!conds.length) return null;
  const vis = sqlVisibility(viewer, sqlParams, alias);
  if (vis) conds.push(vis);
  const del = sqlNotDeleted(om, alias);
  if (del) conds.push(del);
  return (
    `EXISTS (SELECT 1 FROM ${schema}."${om.table}" AS ${alias}` +
    ` WHERE ${alias}."${om.pKey || "id"}"=t1."${f.column}" AND ${conds.join(" AND ")})`
  );
}

// --------------------------------------------------------------------------------------
// -----------------    GET MANY   ------------------------------------------------------
// --------------------------------------------------------------------------------------

// - returns the SQL conditions (WHERE clauses) for the filters and search
//   in the query string (ex: "category=eq.3&search=abc"), values are pushed to sqlParams
// - used by the list (getMany) and charts (getChart) end-points
export function sqlFilters(
  m: Model,
  query: Record<string, string | undefined>,
  sqlParams: unknown[],
  // - who asks (filter "_favorite": the favorites of this user)
  viewer?: Viewer,
  // - a group of "_any" (the deleted records are left out once, outside)
  inGroup = false,
): string[] {
  const pKey = m.pKey!;
  // ---- FILTERING
  const sqlWs: string[] = [];
  // - not the deleted records (soft delete)
  const sqlDel = inGroup ? null : sqlNotDeleted(m);
  if (sqlDel) sqlWs.push(sqlDel);
  // - any of several groups of filters ("_any": JSON list of objects as the
  // - query string, ex: [{"category":"in.1"},{"complete":"0","search":"milk"}])
  // - each group: all its filters (AND), the groups: any of them (OR)
  if (query._any && !inGroup) {
    const w = sqlAnyFilter(m, query._any, sqlParams, viewer);
    if (w) sqlWs.push(w);
  }
  // - records w/ a tag ("_tag=name")
  if (query._tag && !m.dataSource) {
    sqlWs.push(sqlTagFilter(m, String(query._tag), sqlParams));
  }
  if (!m.dataSource) {
    // - favorites of the user ("_favorite=1") or not ("_favorite=0")
    const fav = query._favorite;
    if (fav === "1" || fav === "0") {
      sqlParams.push(m.id, viewer?.id ?? null);
      const n = sqlParams.length;
      sqlWs.push(
        (fav === "0" ? "NOT " : "") +
          `EXISTS (SELECT 1 FROM ${schema}.evol_favorite AS fvf` +
          ` WHERE fvf.entity=$${n - 1} AND fvf.record_id=t1.${pKey}` +
          ` AND fvf.created_by IS NOT DISTINCT FROM $${n})`,
      );
    }
    // - visibility of the records ("visibility=in.private,public")
    const vis = query.visibility;
    if (vis && withVisibility()) {
      const dot = vis.indexOf(".");
      const op = dot > -1 ? vis.slice(0, dot) : "";
      const values = (dot > -1 ? vis.slice(dot + 1) : "")
        .split(",")
        .filter(isVisibility);
      if ((op === "in" || op === "eq") && values.length) {
        sqlParams.push(values);
        sqlWs.push(`t1.visibility = ANY($${sqlParams.length}::text[])`);
      }
    }
    // - number of comments ("_comments=gt.2", "_comments=null": none)
    const com = query._comments;
    if (com) {
      const dot = com.indexOf(".");
      const op = dot > -1 ? com.slice(0, dot) : com;
      const v = Number(dot > -1 ? com.slice(dot + 1) : "");
      const count = (): string => {
        sqlParams.push(m.id);
        return (
          `(SELECT count(*) FROM ${schema}.evol_comment AS cmf` +
          ` WHERE cmf.entity=$${sqlParams.length} AND cmf.record_id=t1.${pKey})`
        );
      };
      if (op === "null" || op === "nn") {
        sqlWs.push(count() + (op === "null" ? "=0" : ">0"));
      } else if (
        ["eq", "ne", "gt", "gte", "lt", "lte"].includes(op) &&
        Number.isInteger(v)
      ) {
        const c = count();
        sqlParams.push(v);
        sqlWs.push(`${c}${sqlOperators[op]}$${sqlParams.length}`);
      }
    }
  }
  let nCollecFilters = 0;
  for (const n in query) {
    const qVal = query[n];
    // - filter on the rows of a collection ("albums.year=gt.2000"): the
    // - records w/ at least one such row
    // - or on the record a lov field points to ("wine.type=in.1"): the
    // - records whose one matches
    if (qVal && n.includes(".")) {
      const w =
        sqlCollecFilter(m, n, qVal, sqlParams, viewer, ++nCollecFilters) ||
        sqlLovFilter(m, n, qVal, sqlParams, viewer, nCollecFilters);
      if (w) sqlWs.push(w);
      continue;
    }
    if (qVal && qVal !== "") {
      const f =
        n === pKey
          ? // - the ids (ex: "id=in.1,4,11": the records of a handpick)
            ({ id: pKey, column: pKey, type: ft.int } as Field)
          : m.fieldsH![n as string] || sysFilterField(m, n);
      // - no filters on personal information (pii): they would tell the values
      if (
        f &&
        !f.pii &&
        ["select", "filter", "search", "order", "page", "pageSize"].indexOf(
          f.column!,
        ) < 0
      ) {
        sqlFieldFilter(f, qVal, sqlParams, sqlWs);
      }
    }
  }

  // ---- SEARCHING
  if (query.search) {
    // TODO: use FTS
    if (!m.searchFields) {
      console.error("No searchFields are specified in model.");
    } else {
      const sqlWsSearch: string[] = [];
      const sqlP = '"' + sqlOperators.ct + "$" + (sqlParams.length + 1);
      m.searchFields.forEach(function (fid) {
        const f = m.fieldsH![fid];
        if (dico.fieldIsArray(f)) {
          sqlWsSearch.push(arrayText(f) + sqlP.slice(1));
        } else {
          sqlWsSearch.push('t1."' + f.column + sqlP);
        }
      });
      if (sqlWsSearch.length) {
        sqlParams.push(likeContains(query.search));
        sqlWs.push(`(${sqlWsSearch.join(" OR ")})`);
      }
    }
  }
  return sqlWs;
}

export const maxAnyGroups = 20;

// - SQL of "_any": groups of filters, any of them (OR)
function sqlAnyFilter(
  m: Model,
  any: string,
  sqlParams: unknown[],
  viewer?: Viewer,
): string | null {
  let groups: unknown;
  try {
    groups = JSON.parse(any);
  } catch {
    throw new CoreError('"_any" must be a JSON list of filters.', 400);
  }
  if (
    !Array.isArray(groups) ||
    groups.length > maxAnyGroups ||
    groups.some((g) => !g || typeof g !== "object" || Array.isArray(g))
  ) {
    throw new CoreError(
      `"_any" must be a list of objects (filters), at most ${maxAnyGroups}.`,
      400,
    );
  }
  if (!groups.length) return null;
  const ors = (groups as Record<string, unknown>[]).map((g) => {
    const q: Record<string, string> = {};
    Object.entries(g).forEach(([k, v]) => {
      // - not the sort, paging, or other "_any"
      if (["order", "page", "pageSize", "_any"].includes(k)) return;
      if (v !== null && v !== undefined && v !== "") q[k] = String(v);
    });
    const ws = sqlFilters(m, q, sqlParams, viewer, true);
    return ws.length ? "(" + ws.join(" AND ") + ")" : "true";
  });
  return "(" + ors.join(" OR ") + ")";
}

// - returns SQL for query returning a set of records
// - what a list needs from a request: the query string, and who asks
export interface ManyRequest {
  query: Record<string, unknown>;
  user?: { id: number } | null;
  role?: Role | null;
}

function SQLgetMany(
  m: Model,
  req: ManyRequest,
  isCSV: boolean,
  wCount: boolean,
) {
  const pKey = m.pKey!;
  let sqlParams: unknown[] = [];
  let fs: Field[];

  // Use typed query params for easier access
  const query = req.query as Record<string, string | undefined>;

  if (isCSV) {
    // - get all fields for CSV download
    fs = m.fields;
  } else {
    // - only get fields w/ inMany=true
    fs = m.fields.filter(dico.fieldInMany);
    // - if no fields are inMany then take the first 5 fields
    if (fs.length === 0) {
      fs = m.fields.slice(0, 5);
    }
  }

  // ---- SELECTION
  let sqlSel = "t1." + pKey + " as id, " + sqls.select(fs, false, true);
  dico.systemFields.forEach((f) => {
    sqlSel += ", t1." + f.column;
    if (f.type === ft.int) {
      sqlSel += "::integer";
    }
  });
  const sqlFrom = m.schemaTable + " AS t1" + sqls.sqlFromLOVs(fs, schema);

  // ---- FILTERING & SEARCHING
  const sqlWs = sqlFilters(m, query, sqlParams, viewerOf(req));
  // - only the records the user can see
  const sqlVis = sqlVisibility(viewerOf(req), sqlParams);
  if (sqlVis) sqlWs.push(sqlVis);
  // - not about the apps the user can't see (comments, tags...)
  const sqlHid = sqlHiddenObjects(m, viewerOf(req), sqlParams);
  if (sqlHid) sqlWs.push(sqlHid);

  // ---- NUMBER OF RECORDS IN THE FIRST COLLECTION (for the list view)
  // - only the child records the user can see
  const collec = !isCSV ? m.collections?.[0] : undefined;
  if (collec?.table && collec.column) {
    const sqlVisC =
      collec.object && getModel(collec.object)
        ? sqlVisibility(viewerOf(req), sqlParams, "c1")
        : null;
    const sqlDelC = sqlNotDeleted(collec.object, "c1");
    sqlSel +=
      `, (SELECT count(*)::integer FROM ${schema}."${collec.table}" AS c1` +
      ` WHERE ${sqlCollecLink(collec, "c1", "t1." + pKey)}` +
      (sqlVisC ? " AND " + sqlVisC : "") +
      (sqlDelC ? " AND " + sqlDelC : "") +
      ") AS _collec_count";
  }

  // ---- NUMBER OF COMMENTS (for the list view)
  if (!isCSV && !m.dataSource) {
    sqlParams.push(m.id);
    sqlSel +=
      `, (SELECT count(*)::integer FROM ${schema}.evol_comment AS cm` +
      ` WHERE cm.entity=$${sqlParams.length} AND cm.record_id=t1.${pKey})` +
      " AS _comment_count";
  }

  // ---- FAVORITE OF THE USER (for the list view, table evol_favorite)
  if (!isCSV && !m.dataSource) {
    sqlParams.push(m.id, viewerOf(req).id);
    const pEntity = sqlParams.length - 1;
    sqlSel +=
      `, EXISTS (SELECT 1 FROM ${schema}.evol_favorite AS fv` +
      ` WHERE fv.entity=$${pEntity} AND fv.record_id=t1.${pKey}` +
      ` AND fv.created_by IS NOT DISTINCT FROM $${sqlParams.length})` +
      " AS _favorite";
  }

  // ---- TAGS OF THE RECORDS (for the Cards view, table evol_tag)
  if (!isCSV && !m.dataSource) {
    sqlParams.push(m.id);
    sqlSel +=
      `, ARRAY(SELECT tg.name FROM ${schema}.evol_tag AS tg` +
      ` WHERE tg.entity=$${sqlParams.length} AND tg.record_id=t1.${pKey}` +
      " ORDER BY lower(tg.name)) AS _tags";
  }

  // ---- RECORD COUNT (added to selection)
  // - number of records matching the filters and search (before pagination)
  if (wCount) {
    sqlSel += ",count(*) OVER()::integer AS _full_count";
  }

  // ---- ORDERING
  // - favorites first or last ("_favorite.desc"), when in the selection
  const orderAliases = !isCSV && !m.dataSource ? ["_favorite"] : [];
  let sqlOrder = "";
  const qOrder = query.order || null;
  if (qOrder) {
    if (qOrder.indexOf(",") > -1) {
      const qOs = qOrder.split(",");
      if (qOs) {
        sqlOrder += qOs
          .map((qo) => sqls.sqlOrderFields(m, qo, orderAliases))
          .join(",");
      }
    } else {
      sqlOrder += sqls.sqlOrderFields(m, qOrder, orderAliases);
    }
  } else if (fs.length) {
    sqlOrder = "2 ASC";
  }

  // ---- SIZE & PAGINATION
  let offset = 0,
    qPageSize: number;

  // - exports (CSV or JSON): no pages, up to csvSize or jsonSize records
  if (query.format === "csv") {
    qPageSize = config.csvSize || 1000;
  } else if (query.format === "json") {
    qPageSize = config.jsonSize || 1000;
  } else {
    qPageSize = pageSizeParam(query.pageSize);
    offset = pageParam(query.page) * qPageSize;
  }

  return {
    select: sqlSel,
    from: sqlFrom,
    where: sqlWs, // = array
    //group: '',
    order: sqlOrder,
    limit: qPageSize,
    offset,
    params: sqlParams,
  };
}

// - returns a set of records (filtered and sorted), w/ the personal
// - information anonymized. For exports (isCSV: CSV or JSON): all the
// - fields, up to csvSize (or jsonSize) records.
// - sample url: http://localhost:3000/api/v1/todo?category=eq.3&order=title.asc&pageSize=50
export async function getMany(
  req: ManyRequest & { entity: string },
  isCSV = false,
): Promise<Record<string, unknown>[]> {
  const m = getModel(req.entity);
  if (!m) {
    throw new CoreError(`Model not found: "${req.entity}"`, 404);
  }
  const sq = SQLgetMany(m, req, isCSV, !isCSV);
  const rows = (await promiseQuery(
    sqls.sqlQuery(sq),
    sq.params,
    false,
  )) as Record<string, unknown>[];
  return anonymizeRecords(m.fields, rows || []);
}

// - number of records the user can see, w/ the filters and search of the
// - query (none: all the records)
export async function countRecords(
  m: Model,
  req: ManyRequest,
  query: Record<string, string | undefined> = {},
): Promise<number> {
  const params: unknown[] = [];
  const ws = sqlFilters(m, query, params, viewerOf(req));
  const sqlVis = sqlVisibility(viewerOf(req), params);
  if (sqlVis) ws.push(sqlVis);
  const sqlHid = sqlHiddenObjects(m, viewerOf(req), params);
  if (sqlHid) ws.push(sqlHid);
  const sql =
    `SELECT count(*)::integer AS n FROM ${m.schemaTable} AS t1` +
    (ws.length ? " WHERE " + ws.join(" AND ") : "");
  const row = (await promiseQuery(sql, params, true)) as { n: number } | null;
  return row?.n ?? 0;
}

// - a page of records and the totals:
// - total: records matching the filters and search (for the pagination)
// - totalAll: all the records (the user can see), only w/ filters or search
export interface ManyPage {
  rows: Record<string, unknown>[];
  total: number;
  totalAll?: number;
}

/** One page of records (filtered and sorted) w/ the totals */
export async function getManyPage(
  req: ManyRequest & { entity: string },
): Promise<ManyPage> {
  const m = getModel(req.entity);
  if (!m) {
    throw new CoreError(`Model not found: "${req.entity}"`, 404);
  }
  const query = req.query as Record<string, string | undefined>;
  const sq = SQLgetMany(m, req, false, true);
  const found = ((await promiseQuery(sqls.sqlQuery(sq), sq.params, false)) ||
    []) as Record<string, unknown>[];
  const rows = anonymizeRecords(
    m.fields,
    found.map(({ _full_count, ...r }) => r),
  );
  // - the count comes w/ the rows (none on a page after the last one)
  let total = found.length ? Number(found[0]._full_count) : 0;
  if (!found.length && sq.offset > 0) {
    total = await countRecords(m, req, query);
  }
  const page: ManyPage = { rows, total };
  // - filtered (more conditions than w/o the query): the total w/o them
  const filtered =
    sqlFilters(m, query, []).length > sqlFilters(m, {}, []).length;
  if (filtered) {
    page.totalAll = await countRecords(m, req);
  }
  return page;
}

export default {
  sqlFilters,
  sqlCollecFilter,
  sqlLovFilter,
  csvHeader,
  getMany,
  getManyPage,
  countRecords,
  SQLgetMany,
};
