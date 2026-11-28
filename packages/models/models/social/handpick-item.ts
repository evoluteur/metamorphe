/*
	Metamorphe Model for the items of the Handpicks
	The records picked by hand in a handpick: the id of the record (of the
	object of the handpick), its position, and notes. Many items for one
	handpick. Table "evol_handpick_item".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const handpick_item = {
  id: "handpick_item",
  oid: 33,
  active: true,
  position: 15,
  world: "social",
  icon: "handpick.svg",
  title: "Handpicked items",
  table: "evol_handpick_item",
  name: "handpicked item",
  namePlural: "handpicked items",
  titleField: "record_id",
  noStats: true,
  fields: [
    {
      id: "handpick",
      type: FieldType.lov,
      label: "Handpick",
      column: "handpick_id",
      object: "handpick",
      required: true,
      width: 50,
      inMany: true,
      lovTable: "evol_handpick",
      lovColumn: "name",
    },
    {
      id: "record_id",
      type: FieldType.integer,
      label: "Record id",
      help: "Id of the record (of the object of the handpick).",
      column: "record_id",
      required: true,
      width: 30,
      inMany: true,
      noCharts: true,
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "#",
      column: "position",
      min: 1,
      width: 20,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      maxLength: 2000,
      width: 100,
      height: 3,
      inMany: true,
      inSearch: true,
    },
  ],
} satisfies Model;
