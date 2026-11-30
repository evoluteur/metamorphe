// Evolutility-UI-React :: pages/Dashboards/dashboardLayout.ts
// Layout of a dashboard in setup mode: order of its graphs (drag and drop)
// and their widths (in columns, drag their right edge), and the changes to
// save in their records ("position" and "width" of "dashboard_graph").
// (c) 2026 Olivier Giulieri

import type { RecordData } from "types/model";

/** "Object" of a graph which is the network of an app (its "field": the
 *  app, "-" for the objects w/o an app); no filters apply to it */
export const networkGraph = "_network";

export interface DashboardLayout {
  /** Ids of the graphs, in order */
  order: string[];
  /** Widths of the graphs (in columns), by id */
  widths: Record<string, number>;
}

/** Layout of the graphs as saved (sorted by position) */
export const layoutOf = (rows: RecordData[]): DashboardLayout => ({
  order: rows.map((g) => String(g.id)),
  widths: Object.fromEntries(
    rows.map((g) => [String(g.id), Math.max(1, Number(g.width) || 1)]),
  ),
});

/** Order w/ the graph moved before the one at "index" (index = length: last) */
export const moveGraph = (
  order: string[],
  id: string,
  index: number,
): string[] => {
  const from = order.indexOf(id);
  if (from < 0) return order;
  const next = order.filter((x) => x !== id);
  // - the graph was before the target: one less before it now
  const to = Math.max(
    0,
    Math.min(next.length, from < index ? index - 1 : index),
  );
  next.splice(to, 0, id);
  return next;
};

/** Width in columns, between 1 and the number of columns of the dashboard */
export const clampWidth = (width: number, columns: number): number =>
  Math.min(columns, Math.max(1, Math.round(width)));

/** Changes to save: position (1, 2, 3...) and width of the graphs, by id
 *  (only the ones which changed) */
export const layoutChanges = (
  rows: RecordData[],
  layout: DashboardLayout,
): Record<string, { position?: number; width?: number }> => {
  const changes: Record<string, { position?: number; width?: number }> = {};
  layout.order.forEach((id, idx) => {
    const row = rows.find((g) => String(g.id) === id);
    if (!row) return;
    const c: { position?: number; width?: number } = {};
    if (Number(row.position) !== idx + 1) c.position = idx + 1;
    const w = layout.widths[id];
    if (w && w !== (Number(row.width) || 1)) c.width = w;
    if (Object.keys(c).length) changes[id] = c;
  });
  return changes;
};
