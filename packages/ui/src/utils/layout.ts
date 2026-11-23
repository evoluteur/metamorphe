/*
  Evolutility-UI-React :: utils/layout.ts

  Layout of the Browse and Edit views (fields order in groups, fields width),
  edited in "Edit layout" mode and saved in the model.

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import type { Field, FieldGroup, Model } from "types/model";
import type { ModelDef } from "types/api";

export interface LayoutDraft {
  /** Field ids of each group (same order as model.groups) */
  groups: string[][];
  /** Width of each field (% of its group) */
  widths: Record<string, number>;
}

export const minWidth = 10;
const widthStep = 5;

// - width in % (multiple of 5, between 10 and 100)
export const snapWidth = (w: number): number =>
  Math.min(100, Math.max(minWidth, Math.round(w / widthStep) * widthStep));

const fieldWidth = (f: Field | undefined): number => {
  const w = Number(f?.width);
  return Number.isFinite(w) && w > 0 ? Math.min(100, w) : 100;
};

// - layout of a (prepared) model
export const layoutFromModel = (model: Model): LayoutDraft => {
  const groups = (model.groups || []).map((g) => [...(g.fields || [])]);
  const widths: Record<string, number> = {};
  groups.flat().forEach((fid) => {
    widths[fid] = fieldWidth(model.fieldsH?.[fid]);
  });
  return { groups, widths };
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

export const setFieldWidth = (
  draft: LayoutDraft,
  fid: string,
  width: number,
): LayoutDraft => ({
  ...draft,
  widths: { ...draft.widths, [fid]: snapWidth(width) },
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
    const w = draft.widths[f.id];
    if (w === undefined || w === fieldWidth(f)) return f;
    const nf: Record<string, unknown> = { ...f, width: w };
    if (w === 100) delete nf.width;
    return nf as unknown as typeof f;
  });
  return { ...def, groups, fields };
};
