/*
	Metamorphe Model for Handpicks
	Sets of records picked by hand, w/ a name and a description: a handpick
	has many items (model "handpick_item"), records of its object ("entity"
	is the id of the object). Ex: "Best of 2026", "To read next".
	Table "evol_handpick".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const handpick = {
  id: "handpick",
  active: true,
  position: 13,
  world: "core",
  icon: "handpick.svg",
  title: "Handpicks",
  table: "evol_handpick",
  name: "handpick",
  namePlural: "handpicks",
  titleField: "name",
  noStats: true,
  layout: [
    {
      type: "panel",
      label: "Handpick",
      width: 12,
      fields: [
        { id: "name", width: 6 },
        { id: "entity", width: 6 },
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
      maxLength: 200,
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
      inMany: true,
      inSearch: true,
    },
    {
      id: "description",
      type: FieldType.textmultiline,
      label: "Description",
      column: "description",
      maxLength: 2000,
      height: 4,
      inMany: true,
      inSearch: true,
    },
  ],
  collections: [
    {
      id: "items",
      title: "Items",
      object: "handpick_item",
      column: "handpick_id",
      icon: "handpick.svg",
      orderBy: "position",
      fields: ["position", "record_id", "notes"],
    },
  ],
} satisfies Model;
