/*
	Metamorphe Model for Genres (of the movies)
	The movies of a genre are the ones w/ its id in their field "genre" (a
	list of ids: lov w/ isArray and object "genre").
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const genre = {
  id: "genre",
  oid: 34,
  parent: "movie",
  active: true,
  position: 153,
  world: "collections",
  icon: "movie.svg",
  title: "Movie Genres",
  table: "movie_genre",
  name: "genre",
  namePlural: "genres",
  titleField: "name",
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 100,
      width: 12,
      inMany: true,
      inSearch: true,
    },
  ],
  collections: [
    {
      id: "movies",
      title: "Movies",
      object: "movie",
      column: "genre_ids",
      icon: "movie.svg",
      orderBy: "title",
      fields: ["title", "year", "director"],
    },
  ],
} satisfies Model;
