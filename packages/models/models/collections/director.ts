/*
	Metamorphe Model for Directors (of the movies)
	The movies of a director are the ones w/ its id in their field
	"director" (lov w/ object "director").
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const director = {
  id: "director",
  oid: 32,
  active: true,
  position: 52,
  world: "collections",
  icon: "director.svg",
  title: "Directors",
  table: "movie_director",
  name: "director",
  namePlural: "directors",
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
      column: "director_id",
      icon: "movie.svg",
      orderBy: "title",
      fields: ["title", "year", "actors"],
    },
  ],
} satisfies Model;
