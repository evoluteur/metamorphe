// Evolutility-UI-React :: utils/chartLink.ts
// Drill-through of the charts: the records of a value of a chart (bar,
// slice of a pie, row of a table), w/ the filters and search of the chart.
// (c) 2026 Olivier Giulieri

import { fieldTypes as ft } from "utils/dico";
import { evoPath } from "utils/format";
import url from "utils/url";
import { chartOtherId } from "dao/mapping";
import type { ChartDatum, Field } from "types/model";
import type { ManyQueryOptions } from "types/api";

// - query params of the chart that are not for the List
const notListParams = ["_type", "page", "pageSize"];

// - filters and search of the records of a value of a chart: those of the
// - chart and the value (null: no records, ex: "Other", the values after the
// - most frequent ones of a text field)
export const chartQuery = (
  field: Pick<Field, "id" | "type">,
  query: ManyQueryOptions | undefined,
  d: ChartDatum,
): ManyQueryOptions | null => {
  if (String(d.id) === chartOtherId) return null;
  const q = { ...query } as Record<string, string | number | undefined>;
  notListParams.forEach((p) => delete q[p]);
  const id = d.id ?? d.label;
  q[field.id] =
    d.from !== undefined
      ? // - range (numbers, dates): from included, to excluded
        `bw.${d.from},${d.to}`
      : field.type === ft.lov
        ? "in." + id
        : field.type === ft.bool
          ? Number(id)
            ? "1"
            : "0"
          : "eq." + id;
  return q as ManyQueryOptions;
};

// - url of the List of the records of a value of a chart
export const chartLink = (
  entity: string,
  field: Pick<Field, "id" | "type">,
  query: ManyQueryOptions | undefined,
  d: ChartDatum,
): string | null => {
  const q = chartQuery(field, query, d);
  return q
    ? `/${evoPath}/${entity}/list?` +
        url.querySearch(q as Record<string, string | number | undefined>)
    : null;
};
