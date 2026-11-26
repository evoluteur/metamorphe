// Evolutility-UI-React :: utils/networkFilters.ts

// Filters of the Network page, kept in the url w/ the world:
// - search: in all the objects
// - hide: objects not shown (comma-separated ids)
// - "{object}.{field}": filter of a field of an object (as in the List view)
// ex: "?world=organizer&search=paris&hide=todo&contact.category=in.1,2"

import type { ManyQueryOptions } from "types/api";

type Params = Record<string, string>;

export const hiddenObjects = (params: Params): string[] =>
  (params.hide || "").split(",").filter(Boolean);

export const toggleObject = (params: Params, entity: string): Params => {
  const hidden = hiddenObjects(params);
  const next = hidden.includes(entity)
    ? hidden.filter((e) => e !== entity)
    : [...hidden, entity];
  const p = { ...params };
  if (next.length) p.hide = next.join(",");
  else delete p.hide;
  return p;
};

/** Query of the records of an object (search and filters of its fields) */
export const objectQuery = (
  params: Params,
  entity: string,
): ManyQueryOptions => {
  const q: ManyQueryOptions = {};
  if (params.search) q.search = params.search;
  const prefix = entity + ".";
  Object.entries(params).forEach(([k, v]) => {
    if (k.startsWith(prefix)) q[k.slice(prefix.length)] = v;
  });
  return q;
};

/** Params w/ the query of an object set (its filters replaced) */
export const setObjectQuery = (
  params: Params,
  entity: string,
  query: ManyQueryOptions,
): Params => {
  const prefix = entity + ".";
  const p: Params = {};
  Object.entries(params).forEach(([k, v]) => {
    if (!k.startsWith(prefix)) p[k] = v;
  });
  Object.entries(query).forEach(([k, v]) => {
    if (k !== "search" && k !== "page" && v !== undefined && v !== "") {
      p[prefix + k] = String(v);
    }
  });
  return p;
};

export const setNetworkSearch = (params: Params, search: string): Params => {
  const p = { ...params };
  if (search) p.search = search;
  else delete p.search;
  return p;
};

/** Only the world (no search, filters or hidden objects) */
// - display options (not filters): kept by "Clear all"
const options = ["world", "tags"];

export const clearNetworkFilters = (params: Params): Params =>
  Object.fromEntries(
    Object.entries(params).filter(([k]) => options.includes(k)),
  );

export const hasNetworkFilters = (params: Params): boolean =>
  Object.keys(params).some((k) => !options.includes(k));
