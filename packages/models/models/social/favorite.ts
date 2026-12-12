/*
	Metamorphe Model for Favorites
	Records of any object flagged as favorite by a user: "entity" is the id
	of the object, "record_id" the id of the record, and "title" its title
	(when it was added). One row per user (the owner, in "created_by") and
	record. The API toggles them at "/:entity/:id/favorite", the UI w/ the
	star next to the title of a record. Favorites are private: users see
	their own (the List of this model is "my favorites").
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const favorite = {
  id: "favorite",
  oid: 18,
  active: true,
  position: 11,
  world: "social",
  icon: "star.svg",
  title: "Favorites",
  table: "evol_favorite",
  name: "favorite",
  namePlural: "favorites",
  titleField: "title",
  noStats: true,
  fields: [
    {
      id: "title",
      type: FieldType.text,
      label: "Title",
      column: "title",
      maxLength: 255,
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
      label: "Favorite",
      fields: [
        "title",
        { id: "entity", width: 7 },
        { id: "record_id", width: 5 },
      ],
    },
  ],
} satisfies Model;
