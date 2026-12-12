/*
  Metamorphe model for the graphs of the Dashboards (table
  "evol_dashboard_graph"). A graph is the chart of one field of an object
  (like in the Charts view): records of "entity" counted by the values of
  "field" (a lov, boolean or number field), drawn as "chartType".
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const dashboard_graph = {
  id: "dashboard_graph",
  world: "dashboards",
  active: true,
  position: 911,
  title: "Graph",
  name: "graph",
  namePlural: "graphs",
  icon: "doc/object.svg",
  table: "evol_dashboard_graph",
  titleField: "title",
  // - second-class object: belongs to its "dashboard"
  parent: "dashboard",
  noStats: true,
  layout: [
    {
      type: "panel",
      label: "Graph",
      width: 12,
      fields: [
        { id: "title", width: 7 },
        { id: "dashboard", width: 5 },
        { id: "entity", width: 4 },
        { id: "field", width: 4 },
        { id: "chartType", width: 4 },
        { id: "width", width: 6 },
        { id: "position", width: 6 },
      ],
    },
    {
      type: "panel",
      label: "Filters",
      width: 12,
      fields: ["filters"],
    },
  ],
  fields: [
    {
      id: "title",
      type: FieldType.text,
      label: "Title",
      column: "title",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "dashboard",
      type: FieldType.lov,
      label: "Dashboard",
      column: "dashboard_id",
      object: "dashboard",
      lovTable: "evol_dashboard",
      lovColumn: "name",
      required: true,
      deleteTrigger: true,
      inMany: true,
    },
    {
      id: "entity",
      type: FieldType.text,
      label: "Object",
      column: "entity",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
      noCharts: true,
      help: 'Id of the object (ex: "todo").',
    },
    {
      id: "field",
      type: FieldType.text,
      label: "Field",
      column: "field",
      required: true,
      maxLength: 100,
      inMany: true,
      help: 'Id of the field to chart: lov, boolean or number (ex: "category").',
    },
    {
      id: "chartType",
      type: FieldType.lov,
      label: "Chart",
      column: "chart_type_id",
      lovTable: "evol_chart_type",
      list: [
        { id: 1, text: "Bars" },
        { id: 2, text: "Pie" },
        { id: 3, text: "Table" },
      ],
      inMany: true,
    },
    {
      id: "width",
      type: FieldType.integer,
      label: "Width",
      column: "width",
      min: 1,
      max: 4,
      defaultValue: 1,
      help: "Number of columns of the dashboard used by the graph.",
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "Position",
      column: "position",
      inMany: true,
      help: "Order of the graph in the dashboard.",
    },
    {
      id: "filters",
      type: FieldType.text,
      label: "Filters",
      column: "filters",
      maxLength: 1000,
      // - in the list of the graphs: the Dashboard page gets them w/ it
      inMany: true,
      help: 'Filters of the records, as in the url of a list (ex: "complete=0&priority=in.1,2").',
    },
  ],
} satisfies Model;
