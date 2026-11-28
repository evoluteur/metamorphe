/*
	Metamorphe Model for Selections
	Saved filters of the users, like favorites but for lists: a selection
	has a name, a description, an object ("entity": id of the object) and
	its filters ("filters": JSON, as in the url of a list, ex:
	{ "category": "in.1,2", "complete": "0", "search": "milk",
	"order": "duedate.asc" }). Private by default (the owner is in
	"created_by"). Table "evol_selection".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const selection = {
  id: "selection",
  oid: 24,
  active: true,
  position: 14,
  world: "social",
  icon: "selection.svg",
  title: "Selections",
  table: "evol_selection",
  name: "selection",
  namePlural: "selections",
  titleField: "name",
  noStats: true,
  groups: [
    {
      type: "panel",
      label: "Selection",
      width: 100,
      fields: ["name", "entity", "description", "filters"],
    },
  ],
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 200,
      width: 62,
      inMany: true,
      inSearch: true,
    },
    {
      id: "entity",
      type: FieldType.text,
      label: "Object",
      help: 'Id of the object of the records (ex: "todo").',
      column: "entity",
      required: true,
      maxLength: 100,
      width: 38,
      inMany: true,
      inSearch: true,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 2000,
      width: 100,
      height: 3,
      inMany: true,
      inSearch: true,
    },
    {
      id: "filters",
      type: FieldType.json,
      label: "Filters",
      help: 'Filters, search and sort, as in the url of a list (ex: { "category": "in.1,2", "search": "milk" }).',
      column: "filters",
      width: 100,
      height: 5,
      // - in lists: the menu and the list of selections open the filtered lists
      inMany: true,
      noCharts: true,
    },
  ],
} satisfies Model;
