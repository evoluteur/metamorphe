/*
  Evolutility-UI-React :: utils/browse.ts

  Rules of the Browse view (generic, for every model). The view has the same
  panels as the Edit view (layout, widths, order of the fields); empty fields
  are hidden (they can be shown), and so are the panels w/o any value.

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import { isTab } from "utils/tabs";
import { fieldTypes as ft } from "utils/dico";
import type {
  Field,
  LayoutPanel,
  LovValue,
  Model,
  RecordData,
} from "types/model";
import { gridCols, toCols } from "utils/width";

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

/** Width of a field in its panel (columns, 1 to 12), as in the Edit view: a
 *  field alone in its panel takes the whole width */
export const browseFieldWidth = (
  panel: LayoutPanel,
  fid: string,
  alone: boolean,
): number => (alone ? gridCols : toCols(panel.widths?.[fid]));

export interface BrowseGroup {
  group: LayoutPanel;
  /** Fields shown (w/ a value, or all of them w/ showEmpty) */
  fields: Field[];
  /** The panel has a single field (it takes the whole width) */
  alone: boolean;
}

/** Panels of the view (the layout of the model) w/ the fields to show */
export const browseGroups = (
  model: Model,
  data: RecordData,
  showEmpty: boolean,
): { groups: BrowseGroup[]; nbEmpty: number } => {
  let nbEmpty = 0;
  const groups = (model.layout || [])
    .map((g) => {
      const all = g.fields
        .map((fid) => model.fieldsH?.[fid])
        .filter((f): f is Field => !!f);
      const fields = all.filter((f) => {
        if (!isEmptyValue(f, data[f.id])) return true;
        nbEmpty++;
        return showEmpty;
      });
      return { group: g, fields, alone: all.length === 1 };
    })
    // - the tabs are kept (w/ their panels after them)
    .filter((g) => isTab(g.group) || g.fields.length > 0);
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
