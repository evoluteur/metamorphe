/*
	Evolutility Model for Music Artist
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const artist = {
  id: "artist",
  oid: 8,
  active: true,
  position: 10,
  world: "music",
  icon: "star.svg",
  title: "Artists",
  table: "music_artist",
  name: "artist",
  namePlural: "artists",
  titleField: "name",
  defaultViewMany: "cards",
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      inMany: true,
      required: true,
      inSearch: true,
    },
    {
      id: "url",
      label: "Web site",
      type: FieldType.url,
      column: "url",
    },
    {
      id: "bdate",
      column: "bdate",
      label: "Birth date",
      type: FieldType.date,
    },
    {
      id: "photo",
      type: FieldType.image,
      label: "Photo",
      inMany: true,
      column: "photo",
    },
    {
      id: "description",
      column: "description",
      type: FieldType.textmultiline,
      label: "Description",
      height: 9,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Artist",
      width: 8,
      fields: [
        "name",
        { id: "url", width: 8 },
        { id: "bdate", width: 4 },
        "description",
      ],
    },
    {
      id: "g2",
      type: "panel",
      label: "Photo",
      width: 4,
      fields: ["photo"],
    },
  ],
  collections: [
    {
      id: "music_album",
      label: "Albums",
      icon: "cd.svg",
      table: "music_album",
      object: "album",
      column: "artist_id",
      orderBy: "title",
      fields: ["title", "cover", "length"],
    },
  ],
} satisfies Model;
