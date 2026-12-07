/*!
 * @metamorphe/core :: charts.ts
 * Charts and graph data
 */

import {
  fieldTypes as ft,
  fieldInCharts,
  fieldIsNumber,
  fieldChartBy,
} from "./dico.ts";
import { getModel } from "./model-manager.ts";
import { promiseQuery } from "./db.ts";
import { CoreError } from "./errors.ts";
import type { Role } from "./roles.ts";
import { lovTextIsPii } from "./pii.ts";
import { sqlFilters } from "./list.ts";
import config from "./config.ts";
import { sqlVisibility, viewerOf, type Viewer } from "./visibility.ts";
import { sqlNotDeleted } from "./soft-delete.ts";
import { sqlCollecLink } from "./collec-link.ts";
import type { Collection, Field, Model } from "./types.ts";

const schema = '"' + (config.schema || "metamorphe") + '"',
  defaultPageSize = config.pageSize || 50;
// - text fields and lists w/ many values: number of values shown (the
// - others are grouped as "Other")
export const chartTextTop = 10;
// - numbers: by value up to this number of values, else by range
export const chartMaxValues = 12;
// - numbers by range: about this number of ranges
const chartBuckets = 10;
export const chartOtherId = "_other";
// - "field" of a chart: the number of records of a collection of each record
// - (ex: "_count_music_album": the albums of each artist)
export const chartCountPrefix = "_count_";

// - returns data for a single chart
// - sample REST url: http://localhost:2000/api/v1/todo/chart/category
// - accepts the same filters and search as the list end-point
//   (ex: /todo/chart/category?complete=0&search=abc)
export async function getChart(req: {
  entity: string;
  user?: { id: number } | null;
  role?: Role | null;
  field: string;
  query?: Record<string, unknown>;
}): Promise<Record<string, unknown>[]> {
  const m = getModel(req.entity),
    fid = req.field;

  if (!m) {
    throw new CoreError(`Model not found: "${req.entity}".`, 404);
  }

  const { sql, params, errorMessage, errorCode } = SQLchartField(
    m,
    fid,
    (req.query || {}) as Record<string, string | undefined>,
    viewerOf(req),
  );

  if (errorMessage) {
    throw new CoreError(errorMessage, errorCode);
  }
  return ((await promiseQuery(sql!, params || [], false)) || []) as Record<
    string,
    unknown
  >[];
}

export function SQLchartField(
  m: Model,
  fid: string,
  query: Record<string, string | undefined> = {},
  viewer?: Viewer,
): {
  sql?: string;
  params?: unknown[];
  errorMessage?: string;
  errorCode?: number;
} {
  const sqlCount = "count(*)::integer AS value";
  let sql: string;

  // - number of records of a collection: a number "field"
  const collec: Collection | undefined = fid.startsWith(chartCountPrefix)
    ? m.collections?.find(
        (c) => chartCountPrefix + c.id === fid && c.table && c.column,
      )
    : undefined;
  const f: Field | undefined = collec
    ? ({ id: fid, type: ft.int, column: fid, label: fid } as Field)
    : m.fieldsH![fid];
  if (!f) {
    return { errorMessage: `Field not found: "${fid}".`, errorCode: 404 };
  }
  // - not for objects w/o charts, or w/o a table (ex: the Designer models)
  if (m.noCharts || m.dataSource) {
    return {
      errorMessage: `No charts for "${m.id}".`,
      errorCode: 400,
    };
  }
  // - not on personal information (pii), not even as the labels of a lov
  if (!collec && (!fieldInCharts(f) || lovTextIsPii(f))) {
    return {
      errorMessage: `Field "${fid}" not allowed in Charts.`,
      errorCode: 400,
    };
  }

  // - filters and search (values are parameterized)
  const params: unknown[] = [];
  const sqlWs = sqlFilters(m, query, params, viewer);
  const sqlVis = sqlVisibility(viewer, params);
  if (sqlVis) sqlWs.push(sqlVis);
  const sqlWhere = sqlWs.length ? " WHERE " + sqlWs.join(" AND ") : "";

  // - second field ("_by", a lov or a boolean): the counts split by its
  // - values (rows w/ by_id and by_label, null w/o it)
  let byId = "NULL::text",
    byLabel = "NULL::text",
    byJoin = "";
  if (query._by) {
    const fb = m.fieldsH![query._by];
    if (!fb || fb.id === f.id || !fieldChartBy(fb) || lovTextIsPii(fb)) {
      return {
        errorMessage: `Field "${query._by}" not allowed to split a chart (a list of values or a boolean).`,
        errorCode: 400,
      };
    }
    const cb = `t1."${fb.column}"`;
    if (fb.type === ft.bool) {
      byId = `(CASE WHEN ${cb} THEN 1 ELSE 0 END)::text`;
      byLabel = `CASE WHEN ${cb} THEN 'Yes' ELSE 'No' END`;
    } else {
      byId = `tb.${fb.lovKey || "id"}::text`;
      byLabel = `tb."${fb.lovColumn || "name"}"::text`;
      byJoin = ` LEFT JOIN ${schema}."${fb.lovTable}" AS tb ON ${cb}=tb.${fb.lovKey || "id"}`;
    }
  }
  const sqlBy = `${byId} AS by_id, ${byLabel} AS by_label`;

  // - collection: its number of records (only the ones the user can see)
  let colCount = "";
  if (collec) {
    const visC =
      collec.object && getModel(collec.object)
        ? sqlVisibility(viewer, params, "c1")
        : null;
    const delC = sqlNotDeleted(collec.object, "c1");
    colCount =
      `(SELECT count(*) FROM ${schema}."${collec.table}" AS c1` +
      ` WHERE ${sqlCollecLink(collec, "c1", "t1." + m.pKey)}` +
      (visC ? " AND " + visC : "") +
      (delC ? " AND " + delC : "") +
      ")";
  }
  const col = colCount || `t1."${f.column}"`,
    sqlFrom = " FROM " + m.schemaTable + " AS t1" + byJoin;
  const sqlAnd = (w: string) => (sqlWhere ? sqlWhere + " AND " : " WHERE ") + w;

  if (f.type === ft.lov && f.isArray && f.lovTable) {
    // - lov w/ many values (ex: actors): each value of each record, the most
    // - frequent ones (and the rest as "Other")
    const clov = f.lovColumn || "name";
    sql = sqlTopValues(
      `SELECT g.id::text AS id, t2."${clov}"::text AS label, g.value, g.by_id, g.by_label FROM (` +
        `SELECT u.v AS id, ${sqlCount}, ${sqlBy}${sqlFrom} CROSS JOIN LATERAL unnest(${col}) AS u(v)${sqlWhere} GROUP BY u.v, by_id, by_label` +
        `) AS g LEFT JOIN ${schema}."${f.lovTable}" AS t2 ON t2.${f.lovKey || "id"}=g.id`,
    );
  } else if (f.type === ft.lov && f.lovTable) {
    const clov = f.lovColumn || "name";
    const t2PK = `t2.${f.lovKey || "id"}`;
    sql =
      `SELECT ${t2PK}, t2.${clov}::text AS label, ${sqlCount}, ${sqlBy}` +
      `${sqlFrom} LEFT JOIN ${schema}."${f.lovTable}" AS t2 ON ${col}=${t2PK}${sqlWhere} GROUP BY ${t2PK}, t2.${clov}, by_id, by_label` +
      ` ORDER BY label ASC, by_label ASC LIMIT ${defaultPageSize * 10};`;
  } else if (f.type === ft.bool) {
    const cId = "CASE " + col + " WHEN true THEN 1 ELSE 0 END",
      cLabel = "CASE " + col + " WHEN true THEN 'Yes' ELSE 'No' END";
    sql =
      `SELECT ${cId}::integer AS id, ${cLabel}::text AS label, ${sqlCount}, ${sqlBy}${sqlFrom}${sqlWhere}` +
      ` GROUP BY ${cId}, ${cLabel}, by_id, by_label ORDER BY label ASC, by_label ASC;`;
  } else if (fieldIsNumber(f)) {
    // - numbers: by value (w/ few values), else by range ("from" included,
    // - "to" excluded) of a round size (1, 2 or 5 x 10^n), about 10 of them
    sql =
      `WITH f AS (SELECT ${col}::numeric AS v, ${sqlBy}${sqlFrom}${sqlAnd(`${col} IS NOT NULL`)}),` +
      ` s AS (SELECT min(v) AS mn, max(v) AS mx, count(DISTINCT v) AS nd, (max(v) - min(v)) / ${chartBuckets}.0 AS raw FROM f),` +
      ` p AS (SELECT s.*, CASE WHEN raw > 0 THEN power(10::numeric, floor(log(raw))) ELSE 1 END AS m FROM s),` +
      ` st AS (SELECT p.*, CASE WHEN raw <= m THEN m WHEN raw <= 2 * m THEN 2 * m WHEN raw <= 5 * m THEN 5 * m ELSE 10 * m END AS step FROM p),` +
      ` b AS (SELECT st.*, floor(mn / step) * step AS start FROM st)` +
      ` SELECT id, label, value, "from", "to", by_id, by_label FROM (` +
      `SELECT f.v::text AS id, f.v::text AS label, ${sqlCount}, NULL::text AS "from", NULL::text AS "to", f.by_id, f.by_label, f.v AS o` +
      ` FROM f, b WHERE b.nd <= ${chartMaxValues} GROUP BY f.v, f.by_id, f.by_label` +
      ` UNION ALL SELECT NULL, NULL, ${sqlCount}, trim_scale(b.start + k * b.step)::text, trim_scale(b.start + (k + 1) * b.step)::text, x.by_id, x.by_label, k` +
      ` FROM (SELECT floor((f.v - b.start) / b.step) AS k, f.by_id, f.by_label FROM f, b WHERE b.nd > ${chartMaxValues}) AS x, b GROUP BY k, b.start, b.step, x.by_id, x.by_label` +
      `) AS y ORDER BY o, by_label;`;
  } else if (f.type === ft.date || f.type === "datetime") {
    // - dates: by month (2 years or less), year (30 or less), or decade
    sql =
      `WITH f AS (SELECT ${col}::date AS v, ${sqlBy}${sqlFrom}${sqlAnd(`${col} IS NOT NULL`)}),` +
      ` s AS (SELECT count(DISTINCT date_part('year', v)) AS ny FROM f),` +
      ` u AS (SELECT CASE WHEN ny <= 2 THEN 'month' WHEN ny <= 30 THEN 'year' ELSE 'decade' END AS unit FROM s),` +
      ` g AS (SELECT date_trunc(u.unit, f.v)::date AS d, u.unit, f.by_id, f.by_label FROM f, u)` +
      ` SELECT to_char(d, CASE unit WHEN 'month' THEN 'YYYY-MM' ELSE 'YYYY' END) AS id,` +
      ` CASE unit WHEN 'month' THEN to_char(d, 'Mon YYYY') WHEN 'year' THEN to_char(d, 'YYYY') ELSE to_char(d, 'YYYY') || 's' END AS label,` +
      ` ${sqlCount}, d::text AS "from",` +
      ` (d + CASE unit WHEN 'month' THEN interval '1 month' WHEN 'year' THEN interval '1 year' ELSE interval '10 years' END)::date::text AS "to",` +
      ` by_id, by_label FROM g GROUP BY d, unit, by_id, by_label ORDER BY d, by_label;`;
  } else if (f.isArray) {
    // - text w/ many values (ex: tags): each value of each record
    sql = sqlTopValues(
      `SELECT u.v AS id, u.v AS label, ${sqlCount}, ${sqlBy}${sqlFrom} CROSS JOIN LATERAL unnest(${col}) AS u(v)${sqlWhere} GROUP BY u.v, by_id, by_label`,
    );
  } else {
    // - text: the most frequent values, and the rest as one group (id
    // - "_other"), by count
    sql = sqlTopValues(
      `SELECT ${col}::text AS id, ${col}::text AS label, ${sqlCount}, ${sqlBy}${sqlFrom}${sqlWhere} GROUP BY ${col}, by_id, by_label`,
    );
  }
  return { sql, params };
}

// - the most frequent values (by their total), and the rest as one group
// - (id "_other"); sqlGroups: rows of id, label, value, by_id, by_label
function sqlTopValues(sqlGroups: string): string {
  return (
    `WITH g AS (${sqlGroups}),` +
    ` t AS (SELECT id, row_number() OVER (ORDER BY sum(value) DESC, min(label)) AS n FROM g WHERE label IS NOT NULL AND label <> '' GROUP BY id),` +
    ` x AS (SELECT CASE WHEN t.n <= ${chartTextTop} THEN g.id ELSE '${chartOtherId}' END AS id,` +
    ` CASE WHEN t.n <= ${chartTextTop} THEN g.label ELSE '${chartOtherId}' END AS label,` +
    ` g.value, g.by_id, g.by_label, least(t.n, ${chartTextTop + 1}) AS n FROM g JOIN t ON t.id = g.id)` +
    ` SELECT id, label, sum(value)::integer AS value, by_id, by_label FROM x GROUP BY id, label, by_id, by_label, n ORDER BY n, by_label;`
  );
}

export default {
  getChart,
  SQLchartField,
};
