/*
  Metamorphe model for the stored models as JSON documents (table "evol_model").
  Each record is a model, edited as a whole in one big JSON field (the API
  validates and saves it like the Designer does: tables are updated, versions
  kept, and the model is reloaded right away).
  Its records are the stored models: no table is created for it.
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const evol_model = {
  id: "evol_model",
  world: "designer",
  dataSource: "json",
  active: true,
  position: 902,
  label: "Models (JSON)",
  name: "model",
  namePlural: "models",
  icon: "doc/model.svg",
  titleField: "label",
  noCharts: true,
  noStats: true,
  groups: [
    {
      type: "panel",
      label: "Model",
      width: 100,
      fields: ["id", "label", "nbFields", "version"],
    },
    {
      type: "panel",
      label: "JSON",
      width: 100,
      fields: ["model"],
    },
  ],
  fields: [
    {
      id: "id",
      label: "Id",
      type: FieldType.text,
      readOnly: true,
      inMany: true,
      inSearch: true,
      width: 34,
      help: "Key of the object, set in the JSON (can't be changed once created).",
    },
    {
      id: "label",
      label: "Label",
      type: FieldType.text,
      readOnly: true,
      inMany: true,
      inSearch: true,
      width: 34,
    },
    {
      id: "nbFields",
      label: "Fields",
      type: FieldType.integer,
      readOnly: true,
      inMany: true,
      width: 16,
    },
    {
      id: "version",
      label: "Version",
      type: FieldType.integer,
      readOnly: true,
      inMany: true,
      width: 16,
    },
    {
      id: "model",
      label: "Model",
      type: FieldType.json,
      required: true,
      height: 30,
      width: 100,
      help: "The whole model (all properties), as JSON.",
    },
  ],
} satisfies Model;
