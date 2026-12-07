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
  parent: "movie",
  active: true,
  position: 152,
  world: "collections",
  icon: "director.svg",
  title: "Movie Directors",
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
      width: 8,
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
      width: 2,
      inMany: true,
    },
    {
      id: "country",
      type: FieldType.text,
      label: "Country",
      column: "country",
      maxLength: 100,
      width: 2,
      inMany: true,
      inSearch: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      width: 12,
      height: 4,
      inSearch: true,
    },
    {
      id: "profile",
      type: FieldType.markdown,
      label: "Profile",
      column: "profile",
      width: 12,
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
