/*
  Evolutility-UI-React :: utils/layout.ts

  Layout of the Browse and Edit views (panels and tabs, fields order in the
  panels, fields width), prepared from the model ("layout") and edited in
  "Edit layout" mode, then saved in the model.
  Fields and panels are on a grid of 12 columns (width: 1 to 12).

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import type { LayoutField, LayoutItem, LayoutPanel, Model } from "types/model";
import type { ModelDef } from "types/api";
import { gridCols, snapCols, toCols } from "utils/width";

export { gridCols, snapCols };

// #region ----- Layout of a model -------------------------------------------

// - id of a field of a panel ("title" or { id: "title", width: 6 })
export const layoutFieldId = (e: LayoutField): string =>
  typeof e === "string" ? e : e?.id;

// - field of a panel w/ its width (its id when it takes the whole width)
export const layoutField = (id: string, cols?: number): LayoutField => {
  const c = toCols(cols);
  return c < gridCols ? { id, width: c } : id;
};

// - panel of a prepared model: the ids of its fields, and their widths
export const prepPanel = (it: LayoutItem | LayoutPanel): LayoutPanel => {
  if ("widths" in it && it.widths) return it as LayoutPanel;
  const widths: Record<string, number> = {};
  const fields = (it.fields || [])
    .map((e) => {
      const id = layoutFieldId(e);
      if (id && typeof e === "object" && e.width !== undefined) {
        widths[id] = toCols(e.width);
      }
      return id;
    })
    .filter(Boolean);
  return { ...it, fields, widths };
};

// - panel of a stored model (fields w/ their widths)
export const storedPanel = (p: LayoutPanel): LayoutItem => {
  const it: LayoutItem & { widths?: unknown } = {
    ...p,
    fields: p.fields.map((fid) => layoutField(fid, p.widths[fid])),
  };
  delete it.widths;
  return it;
};

// - width of a field in a panel (columns): alone in its panel, the whole width
export const panelFieldCols = (
  p: Pick<LayoutPanel, "fields" | "widths">,
  fid: string,
): number => (p.fields.length === 1 ? gridCols : toCols(p.widths?.[fid]));

//#endregion
// #region ----- Edit layout -------------------------------------------------

// - a panel of the layout: a panel of the model ("src": its index in
//   model.layout) or a new panel; "label": its new title
export interface PanelDraft {
  src?: number;
  label?: string;
  width?: number;
}

export interface LayoutDraft {
  /** Field ids of each panel */
  fields: string[][];
  /** Width of each field (columns of the grid, 1 to gridCols) */
  cols: Record<string, number>;
  /** Panels (default: the panels of the model, in order) */
  panels?: PanelDraft[];
}

// - panels of a layout (the panels of the model if not set)
export const panelsOf = (draft: LayoutDraft): PanelDraft[] =>
  draft.panels || draft.fields.map((_, src) => ({ src }));

// - add an empty panel after the panel at "after"
export const addPanel = (
  draft: LayoutDraft,
  after: number,
  label: string,
): LayoutDraft => {
  const panels = [...panelsOf(draft)];
  const fields = [...draft.fields];
  panels.splice(after + 1, 0, { label, width: gridCols });
  fields.splice(after + 1, 0, []);
  return { ...draft, fields, panels };
};

// - move a panel (w/ its fields) before the panel at "to" (or at the end)
export const movePanel = (
  draft: LayoutDraft,
  from: number,
  to: number,
): LayoutDraft => {
  const n = draft.fields.length;
  if (from < 0 || from >= n) return draft;
  let pos = Math.min(Math.max(to, 0), n);
  if (from < pos) pos--;
  if (pos === from) return draft;
  const fields = [...draft.fields];
  const panels = [...panelsOf(draft)];
  const [g] = fields.splice(from, 1);
  const [p] = panels.splice(from, 1);
  fields.splice(pos, 0, g);
  panels.splice(pos, 0, p);
  return { ...draft, fields, panels };
};

// - remove a panel (only an empty one: fields are never lost)
export const removePanel = (draft: LayoutDraft, idx: number): LayoutDraft => {
  if (draft.fields[idx]?.length) return draft;
  return {
    ...draft,
    fields: draft.fields.filter((_, i) => i !== idx),
    panels: panelsOf(draft).filter((_, i) => i !== idx),
  };
};

// - width of a panel (columns of the grid)
export const setPanelWidth = (
  draft: LayoutDraft,
  idx: number,
  cols: number,
): LayoutDraft => ({
  ...draft,
  panels: panelsOf(draft).map((p, i) =>
    i === idx ? { ...p, width: snapCols(cols) } : p,
  ),
});

// - new title of a panel
export const setPanelLabel = (
  draft: LayoutDraft,
  idx: number,
  label: string,
): LayoutDraft => ({
  ...draft,
  panels: panelsOf(draft).map((p, i) => (i === idx ? { ...p, label } : p)),
});

// - layout of a (prepared) model
export const layoutFromModel = (model: Model): LayoutDraft => {
  const panels = model.layout || [];
  const fields = panels.map((p) => [...(p.fields || [])]);
  const cols: Record<string, number> = {};
  panels.forEach((p) =>
    (p.fields || []).forEach((fid) => (cols[fid] = panelFieldCols(p, fid))),
  );
  return { fields, cols, panels: fields.map((_, src) => ({ src })) };
};

// - move a field to a panel, before the field at "index" (or at the end)
export const moveField = (
  draft: LayoutDraft,
  fid: string,
  toPanel: number,
  index?: number,
): LayoutDraft => {
  let pos = index ?? Number.MAX_SAFE_INTEGER;
  const fields = draft.fields.map((fids, pIdx) => {
    const from = fids.indexOf(fid);
    if (from < 0) return fids;
    // - moving down in the same panel: the index shifts by one
    if (pIdx === toPanel && from < pos) pos--;
    return fids.filter((id) => id !== fid);
  });
  const target = fields[toPanel];
  if (!target) return draft;
  fields[toPanel] = [
    ...target.slice(0, pos),
    fid,
    ...target.slice(Math.max(0, pos)),
  ];
  return { ...draft, fields };
};

export const setFieldCols = (
  draft: LayoutDraft,
  fid: string,
  cols: number,
): LayoutDraft => ({
  ...draft,
  cols: { ...draft.cols, [fid]: snapCols(cols) },
});

export const sameLayout = (a: LayoutDraft, b: LayoutDraft): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

// - stored model w/ the new layout. If the model has no layout (the views
//   showed the default panel), the panels of the prepared model are added.
export const applyLayout = (
  def: ModelDef,
  model: Model,
  draft: LayoutDraft,
): ModelDef => {
  const defLayout = ((def.layout as LayoutItem[] | undefined) || []).map(
    prepPanel,
  );
  const panels = panelsOf(draft);
  const nSrc = panels.filter((p) => p.src !== undefined).length;
  const base = defLayout.length === nSrc ? defLayout : model.layout || [];
  // - fields not resized keep their width
  const initial = layoutFromModel(model).cols;
  const widthOf = (fid: string) => {
    const c = draft.cols[fid];
    if (c !== undefined && c !== initial[fid]) return c;
    return base.find((p) => p.fields.includes(fid))?.widths[fid] ?? c;
  };
  const layout: LayoutItem[] = draft.fields
    .map((fids, idx) => {
      const p = panels[idx] || { src: idx };
      const b: Partial<LayoutPanel> =
        p.src !== undefined
          ? base[p.src] || { type: "panel" }
          : { type: "panel", width: p.width ?? gridCols };
      const it: LayoutItem & { widths?: unknown } = {
        ...b,
        fields: fids.map((fid) => layoutField(fid, widthOf(fid))),
      };
      delete it.widths;
      if (p.src !== undefined && p.width !== undefined) it.width = p.width;
      if (p.label !== undefined && p.label.trim()) {
        it.label = p.label.trim();
        delete it.title;
      }
      // - a tab has no fields
      if (it.type === "tab" && !fids.length) delete it.fields;
      return { it, empty: p.src === undefined && !fids.length };
    })
    // - new panels left empty are not kept
    .filter((x) => !x.empty)
    .map((x) => x.it);
  return { ...def, layout };
};

//#endregion
