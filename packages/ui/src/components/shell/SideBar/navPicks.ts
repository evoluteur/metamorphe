// Selections and handpicks of the user, at the top of the menu of the apps
// (after the favorites).
// - Selections (model "selection"): saved filters of the list of an object
//   ("entity"), in "filters" (JSON, as in the url of a list)
// - Handpicks (model "handpick"): records picked by hand ("entity" and
//   "record_id"), w/ a name
import { useMany } from "dao/queries";
import { getModel } from "utils/moMa";
import url from "utils/url";
import { evoPath } from "utils/format";
import { maxFavorites } from "./navFavorites";
import type { RecordData } from "types/model";

export interface NavPick {
  id: string;
  entity: string;
  title: string;
  /** Page of the selection (list w/ its filters) or of the handpick (record) */
  url: string;
  icon: string | undefined;
  /** Handpicks: the record */
  recordId?: string;
  /** Selections: the query of the list (to know if it is the current one) */
  query?: string;
  /** Object of the selection or handpick (also for empty handpicks) */
  object?: string;
}

// - filters of a selection (JSON object, or a query string) as a query
//   string, ex: "category=in.1,2&search=milk"
export const selectionQuery = (filters: unknown): string => {
  let f = filters;
  if (typeof filters === "string") {
    try {
      f = JSON.parse(filters);
    } catch {
      // - not JSON: a query string ("category=in.1,2")
      return filters.replace(/^\?/, "");
    }
  }
  if (!f || typeof f !== "object" || Array.isArray(f)) return "";
  return url.querySearch(
    Object.fromEntries(
      Object.entries(f as Record<string, unknown>)
        .filter(([, v]) => v !== null && v !== undefined && v !== "")
        .map(([k, v]) => [k, String(v)]),
    ),
  );
};

// - page of a selection: the list of its object, w/ its filters
export const selectionUrl = (entity: string, filters: unknown): string => {
  const query = selectionQuery(filters);
  const view = getModel(entity)?.defaultViewMany || "list";
  return `/${evoPath}/${entity}/${view}${query ? "?" + query : ""}`;
};

// - page a record opens, when not its Browse view: a selection opens its
//   filtered list, a model w/ "recordUrl" its page (ex: a dashboard),
//   null: the usual page
export const pickUrl = (entity: string, d: RecordData): string | null => {
  if (entity === "selection") {
    return d.entity && getModel(String(d.entity))
      ? selectionUrl(String(d.entity), d.filters)
      : null;
  }
  const recordUrl = getModel(entity)?.recordUrl;
  return recordUrl && d.id != null
    ? recordUrl.replace("{id}", encodeURIComponent(String(d.id)))
    : null;
};

// - query string in a stable order (to compare 2 of them)
export const sortedQuery = (qs: string): string =>
  [...new URLSearchParams(qs.replace(/^\?/, ""))]
    .filter(([k]) => k !== "page")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

const usePicks = (
  entity: "selection" | "handpick",
  enabled: boolean,
  toPick: (r: RecordData) => NavPick,
  pageSize = maxFavorites,
) => {
  const on = enabled && !!getModel(entity);
  const { data } = useMany(on ? entity : "", {
    order: "name.asc",
    pageSize,
  });
  const picks: NavPick[] = on
    ? (data?.rows || [])
        .map(toPick)
        // - of models that are gone (or not visible): skipped
        .filter((p) => !!getModel(p.entity))
    : [];
  return { picks, total: on ? data?.fullCount || 0 : 0 };
};

/** Selections of the user (saved filters of lists) */
export const useNavSelections = (enabled: boolean, pageSize = maxFavorites) =>
  usePicks(
    "selection",
    enabled,
    (r) => {
      const e = String(r.entity ?? "");
      const query = selectionQuery(r.filters);
      return {
        id: String(r.id),
        entity: e,
        title: String(r.name || e),
        url: selectionUrl(e, r.filters),
        icon: getModel(e)?.icon,
        query: sortedQuery(query),
        object: e,
      };
    },
    pageSize,
  );

// - page of a handpick: its record (one item), the list of its records (by
//   their ids), or the handpick itself (no items yet)
export const handpickUrl = (
  handpickId: string,
  entity: string,
  ids: string[],
): string => {
  if (ids.length === 1) return `/${evoPath}/${entity}/browse/${ids[0]}`;
  if (!ids.length) return `/${evoPath}/handpick/browse/${handpickId}`;
  const view = getModel(entity)?.defaultViewMany || "list";
  return `/${evoPath}/${entity}/${view}?id=in.${ids.join(",")}`;
};

// - ids of the records of each handpick (items in their order)
export const itemsByHandpick = (
  items: RecordData[],
): Record<string, string[]> => {
  const by: Record<string, string[]> = {};
  items.forEach((it) => {
    const h = it.handpick as { id?: unknown } | number | null;
    const hid = String(typeof h === "object" ? (h?.id ?? "") : (h ?? ""));
    if (!hid || it.record_id == null) return;
    (by[hid] ||= []).push(String(it.record_id));
  });
  return by;
};

/** Handpicks of the user (sets of records picked by hand) */
export const useNavHandpicks = (enabled: boolean, pageSize = maxFavorites) => {
  const on = enabled && !!getModel("handpick_item");
  const { data: items } = useMany(on ? "handpick_item" : "", {
    order: "position.asc",
    pageSize: 1000,
  });
  const ids = itemsByHandpick(items?.rows || []);
  return usePicks(
    "handpick",
    enabled,
    (r) => {
      const e = String(r.entity ?? "");
      const hid = String(r.id);
      const recIds = ids[hid] || [];
      const url = handpickUrl(hid, e, recIds);
      return {
        id: hid,
        entity: recIds.length ? e : "handpick",
        title: String(r.name || hid),
        url,
        icon: getModel(e)?.icon,
        recordId: recIds.length === 1 ? recIds[0] : undefined,
        query:
          recIds.length > 1 ? sortedQuery(url.split("?")[1] || "") : undefined,
        object: e,
      };
    },
    pageSize,
  );
};
