/*!
 *  Template library: one JSON file per app template in
 *  templates/library/, w/ its models (as stored in the database) and their
 *  sample data. The API reads these files for the Setup page of the UI.
 *
 *  Other templates can be added to the library as JSON files of the same
 *  shape (see "Template" below).
 *
 *  https://github.com/evoluteur/metamorphe
 *  (c) 2026 Olivier Giulieri
 */

import fs from "fs";
import * as modelsNS from "../models/all_models.ts";
import * as appsNS from "../models/all_apps.ts";
import * as templateModelsNS from "../templates/models/index.ts";
import * as dataNS from "../data/all_data.js";
import { storedModel } from "./models-mapping.ts";
import { makeDirectoryPath } from "./utils.ts";
import { templates, type TemplateDef } from "../templates/templates.ts";
import pkg from "../package.json" with { type: "json" };
import type { Model } from "./types.ts";

type Row = Record<string, unknown>;

export interface Template extends Omit<TemplateDef, "models"> {
  version: string;
  // - models (full models, as stored in table "evol_model"), parents first
  models: Model[];
  // - sample data of the models (the id of a row is its position, from 1)
  data: Record<string, Row[]>;
  // - models of other templates that these models use
  requires: string[];
}

const dir = "templates/library/";

// - objects used by a model (lists of values and collections)
export const usedObjects = (m: Model): string[] => [
  ...new Set(
    [
      ...m.fields.map((f) => f.object),
      ...(m.collections || []).map((c) => c.object),
    ].filter((o): o is string => !!o && o !== m.id),
  ),
];

export function buildTemplate(
  def: TemplateDef,
  all: Record<string, Model>,
  data: Record<string, Row[]>,
): Template {
  const models = def.models.map((id) => {
    if (!all[id]) throw new Error(`Template "${def.id}": no model "${id}".`);
    return storedModel(all[id], all);
  });
  const ids = new Set(def.models);
  const requires = [
    ...new Set(models.flatMap(usedObjects).filter((o) => !ids.has(o))),
  ];
  const sample: Record<string, Row[]> = {};
  def.models.forEach((id) => {
    if (data[id]?.length) sample[id] = data[id];
  });
  return {
    id: def.id,
    name: def.name,
    description: def.description,
    icon: def.icon || models[0].icon,
    category: def.category,
    ...(def.params ? { params: def.params } : {}),
    ...(def.fetch ? { fetch: def.fetch } : {}),
    ...(def.dataNote ? { dataNote: def.dataNote } : {}),
    version: pkg.version,
    models,
    data: sample,
    requires,
  };
}

const build = () => {
  // - models of the demo database, all the apps, and the ones only in
  // - templates
  const all = {
    ...(modelsNS as unknown as Record<string, Model>),
    ...(appsNS as unknown as Record<string, Model>),
    ...(templateModelsNS as unknown as Record<string, Model>),
  };
  const data = dataNS as unknown as Record<string, Row[]>;
  makeDirectoryPath(dir);
  templates.forEach((def) => {
    const bp = buildTemplate(def, all, data);
    fs.writeFileSync(`${dir}${bp.id}.json`, JSON.stringify(bp, null, 1) + "\n");
    const nbRows = Object.values(bp.data).reduce((n, r) => n + r.length, 0);
    console.log(
      `${bp.id}: ${bp.models.length} models, ${nbRows} sample rows` +
        (bp.requires.length ? ` (requires ${bp.requires.join(", ")})` : ""),
    );
  });
  console.log(`${templates.length} templates saved in ${dir}.`);
};

build();
