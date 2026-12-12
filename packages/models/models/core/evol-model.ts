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
  world: "core",
  dataSource: "json",
  active: true,
  position: 902,
  label: "Models",
  name: "model",
  namePlural: "models",
  icon: "doc/model.svg",
  titleField: "label",
  noCharts: true,
  noStats: true,
  layout: [
    {
      type: "panel",
      label: "Model",
      width: 12,
      fields: [
        { id: "id", width: 4 },
        { id: "label", width: 4 },
        { id: "nbFields", width: 2 },
        { id: "version", width: 2 },
      ],
    },
    {
      type: "panel",
      label: "JSON",
      width: 12,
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
      help: "Key of the object, set in the JSON (can't be changed once created).",
    },
    {
      id: "label",
      label: "Label",
      type: FieldType.text,
      readOnly: true,
      inMany: true,
      inSearch: true,
    },
    {
      id: "nbFields",
      label: "Fields",
      type: FieldType.integer,
      readOnly: true,
      inMany: true,
    },
    {
      id: "version",
      label: "Version",
      type: FieldType.integer,
      readOnly: true,
      inMany: true,
    },
    {
      id: "model",
      label: "Model",
      type: FieldType.json,
      required: true,
      height: 30,
      help: "The whole model (all properties), as JSON.",
    },
  ],
} satisfies Model;
