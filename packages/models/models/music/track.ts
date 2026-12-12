/*
	Evolutility Model for Music Track
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const track = {
  id: "track",
  oid: 9,
  active: true,
  position: 30,
  world: "music",
  icon: "music.svg",
  title: "Tracks",
  table: "music_track",
  name: "track",
  namePlural: "tracks",
  titleField: "name",
  noStats: true,
  // - menu of a track: "Add to playlist" (a record of "playlist_track")
  actions: [
    {
      id: "addToPlaylist",
      type: "addTo",
      label: "Add to playlist",
      object: "playlist_track",
      field: "track",
      target: "playlist",
      order: "position",
    },
  ],
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      height: 3,
      inMany: true,
      inSearch: true,
    },
    {
      id: "album",
      type: FieldType.lov,
      label: "Album",
      column: "album_id",
      object: "album",
      height: 1,
      inMany: true,
      lovTable: "music_album",
      lovColumn: "title",
    },
    {
      id: "length",
      type: FieldType.text,
      label: "Length",
      column: "length",
      inMany: true,
    },
    {
      id: "genre",
      type: FieldType.lov,
      label: "Genre",
      column: "genre_id",
      inMany: true,
      lovTable: "music_genre",
      list: [
        { id: 1, text: "Blues" },
        { id: 2, text: "Classical" },
        { id: 3, text: "Country" },
        { id: 4, text: "Electronic" },
        { id: 5, text: "Folk" },
        { id: 6, text: "Jazz" },
        { id: 7, text: "New age" },
        { id: 8, text: "Reggae" },
        { id: 9, text: "Soul" },
      ],
    },
    {
      id: "description",
      column: "description",
      type: FieldType.textmultiline,
      label: "Description",
      height: 3,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Track",
      fields: [
        "name",
        "album",
        { id: "length", width: 5 },
        { id: "genre", width: 7 },
        "description",
      ],
    },
  ],
  // - playlists w/ this track
  collections: [
    {
      id: "playlists",
      label: "Playlists",
      icon: "playlist.svg",
      column: "track_id",
      orderBy: "playlist_id",
      object: "playlist_track",
      fields: ["playlist", "position"],
    },
  ],
} satisfies Model;
