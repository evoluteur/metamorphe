/*
  Layout of the Browse and Edit views of a model ("layout", only used by the
  UI): panels and tabs, w/ the fields of each panel and their width (columns
  of a grid of 12, from 1 to 12, default: 12).

  A field of a panel is its id, or { id, width } when it is narrower:
    layout: [{ type: "panel", label: "Task", fields: ["title", { id: "duedate", width: 5 }] }]

  Older models had "groups" (now "layout") and "width" on the fields:
  upgradeLayout() turns them into the layout.

  (c) 2026 Olivier Giulieri
*/

import type { Model } from "./types.ts";

export type LayoutField = string | { id: string; width?: number };

export interface LayoutItem {
  id?: string;
  /** "panel": fields (default); "tab": starts a tab (w/ the panels after it) */
  type?: "panel" | "tab";
  label?: string;
  title?: string;
  width?: number;
  help?: string;
  header?: string;
  footer?: string;
  fields?: LayoutField[];
}

export const gridCols = 12;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);

// - width in columns (1 to 12). Older models had widths in % (more than 12)
export const toCols = (w: unknown): number => {
  const n = Number(w);
  if (
    w === null ||
    w === undefined ||
    w === "" ||
    !Number.isFinite(n) ||
    n <= 0
  ) {
    return gridCols;
  }
  const c = n > gridCols ? (n / 100) * gridCols : n;
  return Math.min(gridCols, Math.max(1, Math.round(c)));
};

// - id of a field of a panel ("title" or { id: "title", width: 6 })
export const layoutFieldId = (e: unknown): string | undefined =>
  typeof e === "string"
    ? e
    : isObj(e) && typeof e.id === "string"
      ? e.id
      : undefined;

// - ids of the fields of a panel
export const layoutFieldIds = (item: unknown): string[] =>
  isObj(item) && Array.isArray(item.fields)
    ? (item.fields.map(layoutFieldId).filter(Boolean) as string[])
    : [];

const items = (m: Model): LayoutItem[] =>
  Array.isArray(m.layout) ? (m.layout as LayoutItem[]) : [];

// - field of a panel w/ its width (an id when it takes the whole width)
const layoutField = (id: string, w: unknown): LayoutField => {
  const cols = toCols(w);
  return cols < gridCols ? { id, width: cols } : id;
};

// - width of a field in the layout (undefined: not in the layout)
export function layoutWidth(m: Model, fid: string): number | undefined {
  for (const it of items(m)) {
    for (const e of it.fields || []) {
      if (layoutFieldId(e) === fid) {
        return isObj(e) ? toCols(e.width) : gridCols;
      }
    }
  }
  return undefined;
}

// - changes the width of a field (null, "" or 12: the whole width). A field
//   not in the layout is added to its last panel.
export function setLayoutWidth(m: Model, fid: string, w: unknown) {
  const f = layoutField(fid, w);
  let found = false;
  items(m).forEach((it) => {
    if (!Array.isArray(it.fields)) return;
    it.fields = it.fields.map((e) => {
      if (layoutFieldId(e) !== fid) return e;
      found = true;
      return f;
    });
  });
  if (found || f === fid) return;
  const panels = items(m).filter((it) => it.type !== "tab");
  const last = panels[panels.length - 1];
  if (last) {
    last.fields = [...(last.fields || []), f];
  } else {
    m.layout = [
      ...items(m),
      {
        type: "panel",
        fields: [...m.fields.map((x) => x.id).filter((id) => id !== fid), f],
      },
    ];
  }
}

// - renames a field in the layout
export function renameLayoutField(m: Model, from: string, to: string) {
  items(m).forEach((it) => {
    if (!Array.isArray(it.fields)) return;
    it.fields = it.fields.map((e) =>
      layoutFieldId(e) !== from ? e : isObj(e) ? { ...e, id: to } : to,
    );
  });
}

// - removes a field from the layout
export function removeLayoutField(m: Model, fid: string) {
  items(m).forEach((it) => {
    if (Array.isArray(it.fields)) {
      it.fields = it.fields.filter((e) => layoutFieldId(e) !== fid);
    }
  });
}

const capitalize = (s: unknown) =>
  typeof s === "string" && s ? s.charAt(0).toUpperCase() + s.slice(1) : "";

// - older models: "groups" becomes "layout", the "width" of the fields moves
//   to their panel (models w/o groups get one panel w/ all the fields).
//   Changes the model and returns it.
export function upgradeLayout<T>(model: T): T {
  if (!isObj(model)) return model;
  const m = model as unknown as Model & { groups?: unknown };
  if (m.groups !== undefined) {
    if (m.layout === undefined) m.layout = m.groups as LayoutItem[];
    delete m.groups;
  }
  const widths: Record<string, number> = {};
  if (Array.isArray(m.fields)) {
    m.fields.forEach((f) => {
      if (!isObj(f) || !("width" in f)) return;
      const fo = f as Obj;
      if (typeof fo.id === "string" && toCols(fo.width) < gridCols) {
        widths[fo.id] = toCols(fo.width);
      }
      delete fo.width;
    });
  }
  if (!Object.keys(widths).length) return model;
  if (!items(m).length) {
    m.layout = [
      {
        id: "g1",
        type: "panel",
        label: capitalize(m.name) || capitalize(m.id),
        fields: m.fields.map((f) => f.id),
      },
    ];
  }
  items(m).forEach((it) => {
    if (!Array.isArray(it.fields)) return;
    it.fields = it.fields.map((e) =>
      typeof e === "string" && widths[e] ? layoutField(e, widths[e]) : e,
    );
  });
  return model;
}
