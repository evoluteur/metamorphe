/*
	Metamorphe Model for Tags
	Tags on the records of any object: "entity" is the id of the object,
	"record_id" the id of the record, and "name" the tag (one row per tag
	and record). The API serves them for a record at "/:entity/:id/tags",
	filters lists w/ "?_tag=name", and the UI shows them below the title of
	a record (click a tag for the records w/ it).
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const tag = {
  id: "tag",
  active: true,
  position: 12,
  world: "core",
  icon: "doc/tag_pink.svg",
  title: "Tags",
  table: "evol_tag",
  name: "tag",
  namePlural: "tags",
  titleField: "name",
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Tag",
      column: "name",
      required: true,
      maxLength: 50,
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
    },
    {
      id: "record_id",
      type: FieldType.integer,
      label: "Record id",
      column: "record_id",
      required: true,
      inMany: true,
      noCharts: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Tag",
      fields: [
        { id: "name", width: 5 },
        { id: "entity", width: 4 },
        { id: "record_id", width: 3 },
      ],
    },
  ],
} satisfies Model;
