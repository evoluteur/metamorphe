/*
  Evolutility-UI-React :: utils/layout.ts

  Layout of the Browse and Edit views (fields order in groups, fields width),
  edited in "Edit layout" mode and saved in the model.
  While editing, the fields are on a grid of 12 columns (smoother drag and
  drop and resize); once saved, widths are back to % (standard model).

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import type { Field, FieldGroup, Model } from "types/model";
import type { ModelDef } from "types/api";

export interface LayoutDraft {
  /** Field ids of each group (same order as model.groups) */
  groups: string[][];
  /** Width of each field (columns of the grid, 1 to gridCols) */
  cols: Record<string, number>;
}

export const gridCols = 12;

// - number of columns, between 1 and gridCols
export const snapCols = (c: number): number =>
  Math.min(gridCols, Math.max(1, Math.round(c)));

// - width in % -> columns of the grid
export const widthToCols = (w: number): number =>
  snapCols((w / 100) * gridCols);

// - columns of the grid -> width in % (integer)
export const colsToWidth = (c: number): number =>
  Math.round((snapCols(c) / gridCols) * 100);

const fieldWidth = (f: Field | undefined): number => {
  const w = Number(f?.width);
  return Number.isFinite(w) && w > 0 ? Math.min(100, w) : 100;
};

// - layout of a (prepared) model
export const layoutFromModel = (model: Model): LayoutDraft => {
  const groups = (model.groups || []).map((g) => [...(g.fields || [])]);
  const cols: Record<string, number> = {};
  groups.forEach((fids) =>
    fids.forEach((fid) => {
      // - alone in its group: the whole width (as in the views)
      cols[fid] =
        fids.length === 1
          ? gridCols
          : widthToCols(fieldWidth(model.fieldsH?.[fid]));
    }),
  );
  return { groups, cols };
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
  const baseGroups =
    defGroups.length === draft.groups.length ? defGroups : model.groups || [];
  const groups: FieldGroup[] = draft.groups.map((fids, idx) => ({
    ...(baseGroups[idx] || { type: "panel" }),
    fields: fids,
  }));
  const fields = (def.fields || []).map((f) => {
    const c = draft.cols[f.id];
    // - fields not resized keep their width
    if (c === undefined || c === widthToCols(fieldWidth(f))) return f;
    const w = colsToWidth(c);
    const nf: Record<string, unknown> = { ...f, width: w };
    if (w === 100) delete nf.width;
    return nf as unknown as typeof f;
  });
  return { ...def, groups, fields };
};
