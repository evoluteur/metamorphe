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
  oid: 16,
  world: "dashboards",
  active: true,
  position: 910,
  title: "Dashboards",
  name: "dashboard",
  namePlural: "dashboards",
  icon: "doc/object.svg",
  table: "evol_dashboard",
  titleField: "name",
  noCharts: true,
  noStats: true,
  groups: [
    {
      type: "panel",
      label: "Dashboard",
      width: 100,
      fields: ["name", "columns", "position", "description"],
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
      width: 62,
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
      width: 19,
      help: "Number of graphs side by side (1 to 4).",
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "Position",
      column: "position",
      inMany: true,
      width: 19,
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
      width: 100,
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
