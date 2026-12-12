/*
	Metamorphe Model for npm packages (app template "npm packages")
	The packages of an npm user and their downloads (last day, week, month,
	year), fetched from the npm registry and downloads API when the app is
	created (Setup page), and refreshed w/ "Fetch from npm". Not in the demo
	database: only a template. Table "npm_package".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

const downloads = (id: string, label: string, inMany = true) => ({
  id: "downloads_" + id,
  type: FieldType.integer,
  label,
  column: "downloads_" + id,
  format: "0,0",
  inMany,
});

export const npm_package = {
  id: "npm_package",
  active: true,
  position: 11,
  world: "npm",
  icon: "npm-package.svg",
  title: "npm packages",
  table: "npm_package",
  name: "package",
  namePlural: "packages",
  titleField: "name",
  defaultViewMany: "list",
  layout: [
    {
      type: "panel",
      label: "Package",
      width: 7,
      fields: [
        "name",
        "description",
        { id: "version", width: 6 },
        { id: "license", width: 6 },
        "keywords",
        "npm",
        "homepage",
        "repository",
      ],
    },
    {
      type: "panel",
      label: "Downloads",
      width: 5,
      fields: [
        { id: "downloads_day", width: 3 },
        { id: "downloads_week", width: 3 },
        { id: "downloads_month", width: 3 },
        { id: "downloads_year", width: 3 },
        { id: "published", width: 6 },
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
      maxLength: 214,
      inMany: true,
      inSearch: true,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      height: 3,
      inSearch: true,
    },
    {
      id: "version",
      type: FieldType.text,
      label: "Version",
      column: "version",
      maxLength: 50,
      inMany: true,
    },
    {
      id: "license",
      type: FieldType.text,
      label: "License",
      column: "license",
      maxLength: 50,
      inCharts: true,
    },
    {
      id: "keywords",
      type: FieldType.text,
      label: "Keywords",
      column: "keywords",
      isArray: true,
      inSearch: true,
    },
    { id: "npm", type: FieldType.url, label: "npm", column: "npm" },
    {
      id: "homepage",
      type: FieldType.url,
      label: "Home page",
      column: "homepage",
    },
    {
      id: "repository",
      type: FieldType.url,
      label: "Repository",
      column: "repository",
    },
    downloads("day", "Last day", false),
    downloads("week", "Last week"),
    downloads("month", "Last month"),
    downloads("year", "Last year"),
    {
      id: "published",
      type: FieldType.date,
      label: "Last publish",
      column: "published",
      inMany: true,
    },
  ],
} satisfies Model;
