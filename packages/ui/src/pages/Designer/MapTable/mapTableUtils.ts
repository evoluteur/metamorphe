// Metamorphe :: pages/Designer/MapTable/mapTableUtils.ts
// Designer page "Map a table": what the user can change in the model
// proposed by the server for a table (ids, labels, types, fields kept), and
// the model to save.
// (c) 2026 Olivier Giulieri

import type { ModelDef, TableModel } from "types/api";

/** Field of a model as the server sends it (any type of the metamodel) */
export type FieldDef = {
  id: string;
  type: string;
  label?: string;
  column?: string;
  lovTable?: string;
  lovColumn?: string;
  object?: string;
  [prop: string]: unknown;
};

export interface MapField {
  column: string;
  id: string;
  label: string;
  type: string;
  include: boolean;
  /** Field proposed by the server */
  orig: FieldDef;
}

export interface MapConfig {
  id: string;
  title: string;
  name: string;
  namePlural: string;
  world: string;
  fields: MapField[];
}

// - types that can replace one another (same kind of column in the table)
const typeGroups: string[][] = [
  [
    "text",
    "textmultiline",
    "markdown",
    "email",
    "url",
    "image",
    "color",
    "html",
  ],
  ["lov", "integer"],
  ["integer"],
  ["decimal"],
  ["money"],
  ["boolean"],
  ["date"],
  ["datetime"],
  ["time"],
  ["json"],
];

/** Types offered for a field (the type proposed by the server, and the types
 *  stored in the same kind of column) */
export const typeOptions = (orig: FieldDef): string[] =>
  typeGroups.find((g) => g[0] === orig.type) ||
  typeGroups.find((g) => g.includes(orig.type)) || [orig.type];

/** What the user can change, from the model proposed by the server */
export const configOf = (p: TableModel): MapConfig => ({
  id: p.model.id,
  title: (p.model.title as string) || "",
  name: (p.model.name as string) || "",
  namePlural: (p.model.namePlural as string) || "",
  world: (p.model.world as string) || "",
  fields: (p.model.fields as unknown as FieldDef[]).map((f) => ({
    column: (f.column as string) || f.id,
    id: f.id,
    label: f.label || "",
    type: f.type,
    include: true,
    orig: f,
  })),
});

const idRegex = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;

/** Problems that prevent saving ("" for none) */
export const problemOf = (c: MapConfig): string => {
  if (!idRegex.test(c.id)) return "id";
  if (!c.name.trim() || !c.namePlural.trim()) return "name";
  const fields = c.fields.filter((f) => f.include);
  if (!fields.length) return "fields";
  const ids = new Set<string>();
  for (const f of fields) {
    if (!idRegex.test(f.id) || ids.has(f.id)) return "field:" + f.column;
    if (!f.label.trim()) return "field:" + f.column;
    ids.add(f.id);
  }
  return "";
};

/** Model to save (the fields kept, w/ their changes) */
export const buildModel = (p: TableModel, c: MapConfig): ModelDef => {
  const kept = c.fields.filter((f) => f.include);
  const fields = kept.map((f) => {
    const field: FieldDef = {
      ...f.orig,
      id: f.id,
      label: f.label.trim(),
      type: f.type as string,
    };
    if (f.type !== "lov") {
      delete field.lovTable;
      delete field.lovColumn;
      delete field.object;
    }
    return field;
  });
  // - title: the field proposed as title, or the first text field
  const titleIdx = kept.findIndex((f) => f.orig.id === p.model.titleField);
  const title =
    fields[titleIdx] || fields.find((f) => f.type === "text") || fields[0];
  const model: ModelDef = {
    ...p.model,
    id: c.id.trim(),
    title: c.title.trim() || c.namePlural.trim(),
    name: c.name.trim(),
    namePlural: c.namePlural.trim(),
    titleField: title?.id,
    fields: fields as unknown as ModelDef["fields"],
  };
  if (c.world.trim()) {
    model.world = c.world.trim();
  } else {
    delete model.world;
  }
  return model;
};
