/*!
 *  Blueprint library: one JSON file per blueprint (app template) in
 *  blueprints/library/, w/ its models (as stored in the database) and their
 *  sample data. The API reads these files for the Setup page of the UI.
 *
 *  Other blueprints can be added to the library as JSON files of the same
 *  shape (see "Blueprint" below).
 *
 *  https://github.com/evoluteur/metamorphe
 *  (c) 2026 Olivier Giulieri
 */

import fs from "fs";
import * as modelsNS from "../models/all_models.ts";
import * as dataNS from "../data/all_data.js";
import { storedModel } from "./models-mapping.ts";
import { makeDirectoryPath } from "./utils.ts";
import { blueprints, type BlueprintDef } from "../blueprints/blueprints.ts";
import pkg from "../package.json" with { type: "json" };
import type { Model } from "./types.ts";

type Row = Record<string, unknown>;

export interface Blueprint extends Omit<BlueprintDef, "models"> {
  version: string;
  // - models (full models, as stored in table "evol_model"), parents first
  models: Model[];
  // - sample data of the models (the id of a row is its position, from 1)
  data: Record<string, Row[]>;
  // - models of other blueprints that these models use
  requires: string[];
}

const dir = "blueprints/library/";

// - objects used by a model (lists of values and collections)
export const usedObjects = (m: Model): string[] => [
  ...new Set(
    [
      ...m.fields.map((f) => f.object),
      ...(m.collections || []).map((c) => c.object),
    ].filter((o): o is string => !!o && o !== m.id),
  ),
];

export function buildBlueprint(
  def: BlueprintDef,
  all: Record<string, Model>,
  data: Record<string, Row[]>,
): Blueprint {
  const models = def.models.map((id) => {
    if (!all[id]) throw new Error(`Blueprint "${def.id}": no model "${id}".`);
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
    version: pkg.version,
    models,
    data: sample,
    requires,
  };
}

const build = () => {
  const all = modelsNS as unknown as Record<string, Model>;
  const data = dataNS as unknown as Record<string, Row[]>;
  makeDirectoryPath(dir);
  blueprints.forEach((def) => {
    const bp = buildBlueprint(def, all, data);
    fs.writeFileSync(`${dir}${bp.id}.json`, JSON.stringify(bp, null, 1) + "\n");
    const nbRows = Object.values(bp.data).reduce((n, r) => n + r.length, 0);
    console.log(
      `${bp.id}: ${bp.models.length} models, ${nbRows} sample rows` +
        (bp.requires.length ? ` (requires ${bp.requires.join(", ")})` : ""),
    );
  });
  console.log(`${blueprints.length} blueprints saved in ${dir}.`);
};

build();
