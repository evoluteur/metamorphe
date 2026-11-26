/*
  Evolutility-UI-React :: utils/browse.ts

  Rules of the Browse view (generic, for every model):
  - the first image field w/ a value is shown large, beside the details
  - lov values w/ icons and booleans that are true are shown as chips
  - the title field is already the title of the page
  - empty fields are hidden (they can be shown)

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import { fieldTypes as ft } from "utils/dico";
import type { Field, LovValue, Model, RecordData } from "types/model";

/** True when the field has no value to show */
export const isEmptyValue = (f: Field, v: unknown): boolean => {
  if (v === null || v === undefined || v === "") return true;
  if (Array.isArray(v)) return v.length === 0;
  if (f.type === ft.bool) return !v;
  if (f.type === ft.lov) {
    const l = v as LovValue;
    return typeof v === "object" && l.id == null && !l.name;
  }
  if (f.type === ft.json && typeof v === "object") {
    return Object.keys(v as object).length === 0;
  }
  return false;
};

/** Image field shown large (the first one w/ a value) */
export const heroField = (model: Model, data: RecordData): Field | undefined =>
  model.fields.find(
    (f) => f.type === ft.image && !f.isArray && !isEmptyValue(f, data[f.id]),
  );

/** True when the image goes on the right: its group comes after another
 *  group in the model (as in the Edit view) */
export const heroOnRight = (model: Model, hero: Field): boolean => {
  const idx = (model.groups || []).findIndex((g) => g.fields.includes(hero.id));
  return idx > 0;
};

/** Fields shown as chips: lov values w/ an icon, booleans that are true */
export const chipFields = (model: Model, data: RecordData): Field[] =>
  model.fields.filter((f) => {
    const v = data[f.id];
    if (f.isArray || isEmptyValue(f, v)) return false;
    if (f.type === ft.bool) return true;
    return f.type === ft.lov && !!f.lovIcon && !!(v as LovValue)?.icon;
  });

/** Fields which take the whole width of the details */
export const isWideField = (f: Field): boolean =>
  f.type === ft.textml || f.type === ft.json || (f.width ?? 100) >= 100;

export interface BrowseGroup {
  label: string;
  fields: Field[];
}

/** Groups of fields of the details (w/o the hero, chips and title field) */
export const detailGroups = (
  model: Model,
  data: RecordData,
  showEmpty: boolean,
): { groups: BrowseGroup[]; nbEmpty: number } => {
  const hero = heroField(model, data);
  const skip = new Set<string>([
    ...chipFields(model, data).map((f) => f.id),
    ...(hero ? [hero.id] : []),
    ...(model.titleField ? [model.titleField] : []),
  ]);
  let nbEmpty = 0;
  const groups = (model.groups || [])
    .map((g) => {
      const fields = g.fields
        .map((fid) => model.fieldsH?.[fid])
        .filter((f): f is Field => !!f && !skip.has(f.id))
        .filter((f) => {
          if (!isEmptyValue(f, data[f.id])) return true;
          nbEmpty++;
          return showEmpty;
        });
      return { label: g.label || g.title || "", fields };
    })
    .filter((g) => g.fields.length > 0);
  return { groups, nbEmpty };
};

/** "https://www.bdfugue.com/carmen/..." -> "bdfugue.com" */
export const urlDomain = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
