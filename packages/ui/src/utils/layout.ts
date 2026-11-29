/*
  Evolutility-UI-React :: utils/layout.ts

  Layout of the Browse and Edit views (fields order in groups, fields width),
  edited in "Edit layout" mode and saved in the model.
  Fields and panels are on a grid of 12 columns (width: 1 to 12).

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import type { FieldGroup, Model } from "types/model";
import type { ModelDef } from "types/api";
import { gridCols, snapCols, toCols } from "utils/width";

export { gridCols, snapCols };

// - a panel of the layout: a group of the model ("src": its index in
//   model.groups) or a new panel; "label": its new title
export interface PanelDraft {
  src?: number;
  label?: string;
  width?: number;
}

export interface LayoutDraft {
  /** Field ids of each group */
  groups: string[][];
  /** Width of each field (columns of the grid, 1 to gridCols) */
  cols: Record<string, number>;
  /** Panels of the groups (default: the groups of the model, in order) */
  panels?: PanelDraft[];
}

// - panels of a layout (the groups of the model if not set)
export const panelsOf = (draft: LayoutDraft): PanelDraft[] =>
  draft.panels || draft.groups.map((_, src) => ({ src }));

// - add an empty panel after the panel at "after"
export const addPanel = (
  draft: LayoutDraft,
  after: number,
  label: string,
): LayoutDraft => {
  const panels = [...panelsOf(draft)];
  const groups = [...draft.groups];
  panels.splice(after + 1, 0, { label, width: gridCols });
  groups.splice(after + 1, 0, []);
  return { ...draft, groups, panels };
};

// - move a panel (w/ its fields) before the panel at "to" (or at the end)
export const movePanel = (
  draft: LayoutDraft,
  from: number,
  to: number,
): LayoutDraft => {
  const n = draft.groups.length;
  if (from < 0 || from >= n) return draft;
  let pos = Math.min(Math.max(to, 0), n);
  if (from < pos) pos--;
  if (pos === from) return draft;
  const groups = [...draft.groups];
  const panels = [...panelsOf(draft)];
  const [g] = groups.splice(from, 1);
  const [p] = panels.splice(from, 1);
  groups.splice(pos, 0, g);
  panels.splice(pos, 0, p);
  return { ...draft, groups, panels };
};

// - remove a panel (only an empty one: fields are never lost)
export const removePanel = (draft: LayoutDraft, idx: number): LayoutDraft => {
  if (draft.groups[idx]?.length) return draft;
  return {
    ...draft,
    groups: draft.groups.filter((_, i) => i !== idx),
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
  const groups = (model.groups || []).map((g) => [...(g.fields || [])]);
  const cols: Record<string, number> = {};
  groups.forEach((fids) =>
    fids.forEach((fid) => {
      // - alone in its group: the whole width (as in the views)
      cols[fid] =
        fids.length === 1 ? gridCols : toCols(model.fieldsH?.[fid]?.width);
    }),
  );
  return { groups, cols, panels: groups.map((_, src) => ({ src })) };
};

// - move a field to a group, before the field at "index" (or at the end)
export const moveField = (
  draft: LayoutDraft,
  fid: string,
  toGroup: number,
  index?: number,
): LayoutDraft => {
  let pos = index ?? Number.MAX_SAFE_INTEGER;
  const groups = draft.groups.map((fids, gIdx) => {
    const from = fids.indexOf(fid);
    if (from < 0) return fids;
    // - moving down in the same group: the index shifts by one
    if (gIdx === toGroup && from < pos) pos--;
    return fids.filter((id) => id !== fid);
  });
  const target = groups[toGroup];
  if (!target) return draft;
  groups[toGroup] = [
    ...target.slice(0, pos),
    fid,
    ...target.slice(Math.max(0, pos)),
  ];
  return { ...draft, groups };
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

// - stored model w/ the new layout. If the model has no groups (the views
//   showed the default group), the groups of the prepared model are added.
export const applyLayout = (
  def: ModelDef,
  model: Model,
  draft: LayoutDraft,
): ModelDef => {
  const defGroups = (def.groups as FieldGroup[] | undefined) || [];
  const panels = panelsOf(draft);
  const nSrc = panels.filter((p) => p.src !== undefined).length;
  const baseGroups = defGroups.length === nSrc ? defGroups : model.groups || [];
  const groups: FieldGroup[] = draft.groups
    .map((fids, idx) => {
      const p = panels[idx] || { src: idx };
      const base: Partial<FieldGroup> =
        p.src !== undefined
          ? baseGroups[p.src] || { type: "panel" }
          : { type: "panel", width: p.width ?? gridCols };
      const g: FieldGroup = { ...base, fields: fids };
      if (p.src !== undefined && p.width !== undefined) g.width = p.width;
      if (p.label !== undefined && p.label.trim()) {
        g.label = p.label.trim();
        delete g.title;
      }
      return { g, empty: p.src === undefined && !fids.length };
    })
    // - new panels left empty are not kept
    .filter((x) => !x.empty)
    .map((x) => x.g);
  const fields = (def.fields || []).map((f) => {
    const c = draft.cols[f.id];
    // - fields not resized keep their width
    if (c === undefined || c === toCols(f.width)) return f;
    const nf: Record<string, unknown> = { ...f, width: c };
    if (c === gridCols) delete nf.width;
    return nf as unknown as typeof f;
  });
  return { ...def, groups, fields };
};
