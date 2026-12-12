/*
	Evolutility Model for Comments
	Comments on the records of any object: "entity" is the id of the object
	and "record_id" the id of the record. The API serves them for a record
	at "/:entity/:id/comments" (w/ the visibility of the record), and the UI
	shows them in the Browse and Edit views.
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const comment = {
  id: "comment",
  oid: 13,
  active: true,
  position: 10,
  world: "social",
  icon: "comment.svg",
  title: "Comments",
  table: "evol_comment",
  name: "comment",
  namePlural: "comments",
  titleField: "body",
  noStats: true,
  noCharts: true,
  fields: [
    {
      id: "body",
      type: FieldType.textmultiline,
      label: "Comment",
      column: "body",
      required: true,
      maxLength: 2000,
      height: 6,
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
    },
    {
      id: "edited_at",
      type: FieldType.datetime,
      label: "Edited",
      column: "edited_at",
      readOnly: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Comment",
      fields: [
        "body",
        { id: "entity", width: 7 },
        { id: "record_id", width: 5 },
        { id: "edited_at", width: 5 },
      ],
    },
  ],
} satisfies Model;
