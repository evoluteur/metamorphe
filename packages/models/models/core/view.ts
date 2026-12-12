/*
  Metamorphe model for the custom views (table "evol_view").
  A custom view shows the records of an object in its own way: generated
  html, css and js (kept apart), run in a sandboxed iframe inside the app,
  w/ the bridge "evol.js" to get the data and act on it.
  Kinds: One (a record), Handful (2 to 10 records), Many (a list).
  Views only update records (evol.update): saved at once, or kept until the
  Save button of the app ("saveMode"). New and Delete stay in the app.
  Changing the views needs the designer role (core/roles.ts).
  System table of Metamorphe, like "evol_dashboard" for the dashboards.
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const view = {
  id: "view",
  world: "designer",
  active: true,
  position: 920,
  title: "Custom views",
  name: "view",
  namePlural: "views",
  icon: "doc/object.svg",
  table: "evol_view",
  titleField: "label",
  noCharts: true,
  noStats: true,
  layout: [
    {
      type: "panel",
      label: "View",
      width: 12,
      fields: [
        { id: "label", width: 6 },
        { id: "entity", width: 3 },
        { id: "kind", width: 3 },
        { id: "saveMode", width: 3 },
        { id: "roles", width: 6 },
        { id: "position", width: 3 },
        "description",
      ],
    },
    {
      type: "panel",
      label: "Code",
      width: 12,
      fields: ["html", "css", "js"],
    },
  ],
  fields: [
    {
      id: "label",
      type: FieldType.text,
      label: "Label",
      column: "label",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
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
      id: "kind",
      type: FieldType.lov,
      label: "Kind",
      column: "kind_id",
      lovTable: "evol_view_kind",
      list: [
        { id: 1, text: "One" },
        { id: 2, text: "Handful" },
        { id: 3, text: "Many" },
      ],
      required: true,
      defaultValue: 1,
      inMany: true,
      help: "One: a record. Handful: 2 to 10 records. Many: a list.",
    },
    {
      id: "saveMode",
      type: FieldType.lov,
      label: "Changes",
      column: "save_mode_id",
      lovTable: "evol_view_save_mode",
      list: [
        { id: 1, text: "Saved at once" },
        { id: 2, text: "Saved w/ Save" },
      ],
      defaultValue: 1,
      inMany: true,
      help: "Changes asked by the view (evol.update): saved at once, or kept until the Save button of the app.",
    },
    {
      id: "roles",
      type: FieldType.lov,
      isArray: true,
      label: "Roles",
      column: "roles",
      lovTable: "evol_view_role",
      list: [
        { id: 1, text: "Viewer" },
        { id: 2, text: "Editor" },
        { id: 3, text: "Designer" },
        { id: 4, text: "Admin" },
      ],
      help: "Who sees the view. None: everyone who can see the object.",
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "Position",
      column: "position",
      inMany: true,
      help: "Order in the menu of the views.",
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 1000,
      height: 2,
      inSearch: true,
    },
    {
      id: "html",
      type: FieldType.textmultiline,
      label: "HTML",
      column: "html",
      maxLength: 200000,
      height: 10,
      help: "Body of the view. The bridge evol.js and the design system are added by the app.",
    },
    {
      id: "css",
      type: FieldType.textmultiline,
      label: "CSS",
      column: "css",
      maxLength: 200000,
      height: 8,
      help: "Use the variables of the theme (ex: var(--evo-text)), no fixed colors.",
    },
    {
      id: "js",
      type: FieldType.textmultiline,
      label: "JavaScript",
      column: "js",
      maxLength: 200000,
      height: 10,
      help: "Runs after evol.js: evol.onData(fn) gets the data, evol.update(id, values) changes a record, evol.open(id) opens one.",
    },
  ],
} satisfies Model;
