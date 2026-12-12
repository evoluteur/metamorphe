/*
	Metamorphe Model for Actors (of the movies)
	The movies of an actor are the ones w/ its id in their field "actors" (a
	list of ids: lov w/ isArray and object "actor").
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const actor = {
  id: "actor",
  oid: 26,
  parent: "movie",
  active: true,
  position: 151,
  world: "collections",
  icon: "actor.svg",
  title: "Movie Actors",
  table: "movie_actor",
  name: "actor",
  namePlural: "actors",
  titleField: "name",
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
      id: "born",
      type: FieldType.integer,
      format: "year",
      label: "Born",
      help: "Year of birth.",
      column: "born",
      inMany: true,
    },
    {
      id: "country",
      type: FieldType.text,
      label: "Country",
      column: "country",
      maxLength: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      height: 4,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Actor",
      fields: [
        { id: "name", width: 8 },
        { id: "born", width: 2 },
        { id: "country", width: 2 },
        "notes",
      ],
    },
  ],
  collections: [
    {
      id: "movies",
      title: "Movies",
      object: "movie",
      column: "actor_ids",
      icon: "movie.svg",
      orderBy: "title",
      fields: ["title", "year", "director"],
    },
  ],
} satisfies Model;
