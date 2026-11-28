/*
	Metamorphe Model for Handpicks
	Records of any object picked by hand, w/ a name and a description: a
	handpick points to one record ("entity" is the id of its object,
	"record_id" the id of the record). Ex: "Best of 2026", "To read next".
	Table "evol_handpick".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const handpick = {
  id: "handpick",
  oid: 23,
  active: true,
  position: 13,
  world: "social",
  icon: "handpick.svg",
  title: "Handpicks",
  table: "evol_handpick",
  name: "handpick",
  namePlural: "handpicks",
  titleField: "name",
  noStats: true,
  groups: [
    {
      type: "panel",
      label: "Handpick",
      width: 100,
      fields: ["name", "entity", "record_id", "description"],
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
      width: 50,
      inMany: true,
      inSearch: true,
    },
    {
      id: "entity",
      type: FieldType.text,
      label: "Object",
      help: 'Id of the object of the record (ex: "todo").',
      column: "entity",
      required: true,
      maxLength: 100,
      width: 30,
      inMany: true,
      inSearch: true,
    },
    {
      id: "record_id",
      type: FieldType.integer,
      label: "Record id",
      column: "record_id",
      required: true,
      width: 20,
      inMany: true,
      noCharts: true,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 2000,
      width: 100,
      height: 4,
      inMany: true,
      inSearch: true,
    },
  ],
} satisfies Model;
