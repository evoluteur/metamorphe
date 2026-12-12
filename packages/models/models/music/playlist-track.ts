/*
	Evolutility Model for the tracks of the playlists
	Link between playlists and tracks (many-to-many) w/ the position of the
	track in the playlist.
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.js";

export const playlist_track = {
  id: "playlist_track",
  oid: 20,
  active: true,
  position: 50,
  world: "music",
  icon: "music.svg",
  title: "Playlist tracks",
  table: "music_playlist_track",
  name: "playlist track",
  namePlural: "playlist tracks",
  titleField: "track",
  // - second-class object: belongs to its "playlist"
  parent: "playlist",
  noStats: true,
  // - its track added to another playlist
  actions: [
    {
      id: "addToPlaylist",
      type: "addTo",
      label: "Add to playlist",
      object: "playlist_track",
      field: "track",
      target: "playlist",
      order: "position",
      from: "track",
    },
  ],
  fields: [
    {
      id: "playlist",
      type: FieldType.lov,
      label: "Playlist",
      column: "playlist_id",
      object: "playlist",
      required: true,
      inMany: true,
      lovTable: "music_playlist",
      lovColumn: "name",
    },
    {
      id: "track",
      type: FieldType.lov,
      label: "Track",
      column: "track_id",
      object: "track",
      required: true,
      inMany: true,
      lovTable: "music_track",
      lovColumn: "name",
    },
    {
      id: "position",
      type: FieldType.integer,
      label: "#",
      column: "position",
      min: 1,
      inMany: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Playlist track",
      fields: [
        { id: "playlist", width: 6 },
        { id: "track", width: 6 },
        { id: "position", width: 2 },
      ],
    },
  ],
} satisfies Model;
