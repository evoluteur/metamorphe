// @metamorphe/ui :: pages/Designer/importModels.ts
// "Import models (JSON)" of the Designer: a file w/ one model or a list of
// models (as "Export models" makes them). New models are created, the others
// updated (unchanged ones are skipped). The Designer models (objects,
// fields: w/ a dataSource) are skipped: they are part of the app.
// (c) 2026 Olivier Giulieri

import type { ModelDef } from "types/api";

export type ImportStatus =
  "created" | "updated" | "unchanged" | "skipped" | "error";

export interface ImportResult {
  id: string;
  status: ImportStatus;
  message?: string;
}

// - models of a JSON file (one model, or a list of them)
export const parseModels = (text: string): ModelDef[] => {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : [data];
  if (!list.every((m) => m && typeof m === "object" && !Array.isArray(m))) {
    throw new Error("The file must contain a model or a list of models.");
  }
  return list as ModelDef[];
};

// - a model w/o the props of the server (version, date)
export const withoutMeta = (m: ModelDef): ModelDef => {
  const rest: ModelDef = { ...m };
  delete rest._version;
  delete rest._updatedAt;
  delete rest._owner;
  delete rest._visibility;
  return rest;
};

// - same model (props in any order)
const sorted = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(sorted)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v as object)
            .sort()
            .map((k) => [k, sorted((v as Record<string, unknown>)[k])]),
        )
      : v;
export const sameModel = (a: ModelDef, b: ModelDef): boolean =>
  JSON.stringify(sorted(withoutMeta(a))) ===
  JSON.stringify(sorted(withoutMeta(b)));

// - order to save them: the objects their fields point to first
export const importOrder = (models: ModelDef[]): ModelDef[] => {
  const byId = new Map(models.map((m) => [String(m.id), m]));
  const out: ModelDef[] = [];
  const visit = (m: ModelDef, trail: string[]) => {
    if (out.includes(m) || trail.includes(String(m.id))) return;
    (m.fields || []).forEach((f) => {
      const o = (f as { object?: string }).object;
      const dep = o && o !== m.id ? byId.get(o) : undefined;
      if (dep) visit(dep, [...trail, String(m.id)]);
    });
    out.push(m);
  };
  models.forEach((m) => visit(m, []));
  return out;
};
