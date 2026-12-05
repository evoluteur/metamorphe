/*
  Metamorphe :: 042_playlist_track_add_to.sql

  Playlist tracks (model "playlist_track"): action "Add to playlist" (its
  track added to another playlist, w/ "from": "track"). Only if the model
  has no actions yet. Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{actions}',
  '[{"id": "addToPlaylist", "type": "addTo", "label": "Add to playlist", "object": "playlist_track", "field": "track", "target": "playlist", "order": "position", "from": "track"}]'::jsonb
)
WHERE id = 'playlist_track'
  AND NOT (model::jsonb ? 'actions');
