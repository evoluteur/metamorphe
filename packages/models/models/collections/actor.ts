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
  active: true,
  position: 51,
  world: "collections",
  icon: "actor.svg",
  title: "Actors",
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
      width: 62,
      inMany: true,
      inSearch: true,
    },
    {
      id: "born",
      type: FieldType.integer,
      label: "Born",
      help: "Year of birth.",
      column: "born",
      width: 19,
      inMany: true,
    },
    {
      id: "country",
      type: FieldType.text,
      label: "Country",
      column: "country",
      maxLength: 100,
      width: 19,
      inMany: true,
      inSearch: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      width: 100,
      height: 4,
      inSearch: true,
    },
    {
      id: "profile",
      type: FieldType.markdown,
      label: "Profile",
      column: "profile",
      width: 100,
      height: 4,
      inSearch: true,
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
