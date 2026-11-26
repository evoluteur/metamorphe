/*
	Evolutility Model for Movies
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.js";

export const movie = {
  id: "movie",
  oid: 12,
  active: true,
  position: 50,
  world: "organizer",
  icon: "movie.svg",
  title: "Movies",
  table: "movie",
  name: "movie",
  namePlural: "movies",
  titleField: "title",
  fields: [
    {
      id: "title",
      type: FieldType.text,
      label: "Title",
      column: "title",
      required: true,
      maxLength: 255,
      width: 62,
      inMany: true,
      inSearch: true,
    },
    {
      id: "title_us",
      type: FieldType.text,
      label: "English title",
      column: "title_us",
      maxLength: 255,
      width: 38,
      inMany: true,
      inSearch: true,
    },
    {
      id: "language",
      type: FieldType.lov,
      label: "Language",
      column: "language_id",
      width: 25,
      inMany: true,
      lovTable: "movie_language",
      lovIcon: true,
      list: [
        { id: 1, text: "English", icon: "flags/us.png" },
        { id: 2, text: "French", icon: "flags/fr.png" },
      ],
    },
    {
      id: "year",
      type: FieldType.integer,
      label: "Year",
      column: "year",
      width: 25,
      inMany: true,
    },
    {
      id: "director",
      type: FieldType.text,
      label: "Director",
      column: "director",
      maxLength: 255,
      width: 50,
      inMany: true,
      inSearch: true,
    },
    {
      id: "pix",
      type: FieldType.image,
      label: "Poster",
      column: "pix",
      width: 50,
      inMany: true,
    },
    {
      id: "imdb",
      type: FieldType.url,
      label: "IMDb",
      column: "imdb",
      width: 100,
    },
    {
      id: "seen",
      type: FieldType.boolean,
      label: "Seen",
      column: "seen",
      width: 25,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      width: 100,
      height: 5,
      inSearch: true,
    },
  ],
} satisfies Model;
