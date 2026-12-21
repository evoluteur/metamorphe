/*
  Metamorphe model for Dashboards (table "evol_dashboard").
  A dashboard is a collection of graphs (model "dashboard_graph", table
  "evol_dashboard_graph"): charts of the objects, like the ones of the
  Charts view, laid out on one page.
  System tables of Metamorphe, like "evol_model" for the models.
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const dashboard = {
  id: "dashboard",
  world: "dashboards",
  active: true,
  position: 910,
  title: "Dashboards",
  name: "dashboard",
  namePlural: "dashboards",
  icon: "doc/object.svg",
  table: "evol_dashboard",
  titleField: "name",
  // - a dashboard opens on its page (its graphs), not in Browse
  recordUrl: "/dashboards/{id}",
  noCharts: true,
  noStats: true,
  layout: [
    {
      type: "panel",
      label: "Dashboard",
      width: 12,
      fields: [
        { id: "name", width: 8 },
        { id: "columns", width: 2 },
        { id: "position", width: 2 },
        "description",
      ],
    },
  ],
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "columns",
      type: FieldType.integer,
      label: "Columns",
      column: "columns",
      min: 1,
      max: 4,
      defaultValue: 2,
      inMany: true,
      help: "Number of graphs side by side (1 to 4).",
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "Position",
      column: "position",
      inMany: true,
      help: "Order in the list of dashboards.",
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 1000,
      height: 3,
      inSearch: true,
    },
  ],
  collections: [
    {
      id: "graphs",
      title: "Graphs",
      object: "dashboard_graph",
      table: "evol_dashboard_graph",
      column: "dashboard_id",
      orderBy: "position",
      fields: ["title", "entity", "field", "chartType", "width", "position"],
    },
  ],
} satisfies Model;
