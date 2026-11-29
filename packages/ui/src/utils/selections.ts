/*
  Evolutility-UI-React :: utils/selections.ts

  Several selections (saved filters) applied to a list, w/ AND or OR:
  - AND: their filters together (a field in several: the last one wins)
  - OR: the records of any of them, sent to the API as "_any" (JSON list of
    the filters of each selection)
  The selections applied are in the url ("_sel": their ids, "_selop": "and"
  or "or"), the API ignores them.

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import { clearFilters } from "utils/advancedFilter";
import { selectionQuery } from "components/shell/SideBar/navPicks";
import type { ManyQueryOptions } from "types/api";
import type { RecordData } from "types/model";

export type SelectionOp = "and" | "or";

/** Ids of the selections applied (url "_sel") */
export const selectedSelections = (query: ManyQueryOptions): string[] =>
  query._sel ? String(query._sel).split(",").filter(Boolean) : [];

/** AND or OR (url "_selop", default AND) */
export const selectionOp = (query: ManyQueryOptions): SelectionOp =>
  query._selop === "or" ? "or" : "and";

// - filters of a selection, as a query (ex: { category: "in.1" })
const filtersOf = (r: RecordData): Record<string, string> =>
  Object.fromEntries(new URLSearchParams(selectionQuery(r.filters)));

/** New query: the selections (ids, in order) w/ AND or OR, instead of the
 *  current filters (the sort is kept) */
export const applySelections = (
  query: ManyQueryOptions,
  selections: RecordData[],
  ids: string[],
  op: SelectionOp,
): ManyQueryOptions => {
  const q: ManyQueryOptions = clearFilters(query);
  const chosen = ids
    .map((id) => selections.find((r) => String(r.id) === id))
    .filter((r): r is RecordData => !!r);
  if (!chosen.length) return q;
  q._sel = chosen.map((r) => String(r.id)).join(",");
  q._selop = op;
  if (op === "and" || chosen.length === 1) {
    chosen.forEach((r) => Object.assign(q, filtersOf(r)));
    return q;
  }
  q._any = JSON.stringify(
    chosen.map((r) => {
      const {
        order,
        page: _p,
        pageSize: _ps,
        _any: _a,
        _sel: _s,
        _selop: _so,
        ...filters
      } = filtersOf(r);
      // - the sort of the first selection w/ one
      if (order && !q.order) q.order = order;
      return filters;
    }),
  );
  return q;
};

/** Query w/o the selections in OR (url "_any", "_sel", "_selop") */
export const removeAnySelections = (
  query: ManyQueryOptions,
): ManyQueryOptions => {
  const { _any: _a, _sel: _s, _selop: _so, ...q } = query;
  return q;
};
