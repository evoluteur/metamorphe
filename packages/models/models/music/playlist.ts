/*
	Evolutility Model for Music Playlist
	A playlist: tracks (from any album) in an order (see playlist_track).
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.js";

export const playlist = {
  id: "playlist",
  oid: 19,
  active: true,
  position: 40,
  world: "music",
  icon: "playlist.svg",
  title: "Playlists",
  table: "music_playlist",
  name: "playlist",
  namePlural: "playlists",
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
      width: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "description",
      column: "description",
      type: FieldType.textmultiline,
      label: "Description",
      maxLength: 1000,
      width: 100,
      height: 3,
      inMany: true,
      inSearch: true,
    },
  ],
  collections: [
    {
      id: "tracks",
      label: "Tracks",
      icon: "music.svg",
      column: "playlist_id",
      orderBy: "position",
      object: "playlist_track",
      fields: ["position", "track"],
    },
  ],
} satisfies Model;
