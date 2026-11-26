/*
  Metamorphe :: 016_playlists.sql

  Playlists in the music world: tables "music_playlist" (model "playlist")
  and "music_playlist_track" (model "playlist_track", tracks of the
  playlists w/ their position), demo playlists, the 2 models, and the
  collection "Playlists" in the model "track". Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS music_playlist (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "description" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE TABLE IF NOT EXISTS music_playlist_track (
  id serial PRIMARY KEY,
  "playlist_id" integer,
  "track_id" integer,
  "position" integer,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_music_playlist_track_playlist_id ON music_playlist_track USING btree ("playlist_id");
CREATE INDEX IF NOT EXISTS idx_music_playlist_track_track_id ON music_playlist_track USING btree ("track_id");

DROP TRIGGER IF EXISTS tr_u_music_playlist ON music_playlist;
CREATE TRIGGER tr_u_music_playlist BEFORE UPDATE ON music_playlist FOR EACH ROW EXECUTE PROCEDURE updated_at();
DROP TRIGGER IF EXISTS tr_u_music_playlist_track ON music_playlist_track;
CREATE TRIGGER tr_u_music_playlist_track BEFORE UPDATE ON music_playlist_track FOR EACH ROW EXECUTE PROCEDURE updated_at();

COMMENT ON TABLE music_playlist IS 'Playlists';
COMMENT ON TABLE music_playlist_track IS 'Playlist tracks';

-- - demo playlists (only if there are none yet), public
INSERT INTO music_playlist("name", "description", visibility)
SELECT v.name, v.description, 'public' FROM (VALUES
  ('Morning Calm', 'Mantras and chants to start the day gently.'),
  ('Late Night Electronic', 'Downtempo and electronic tracks for the evening.'),
  ('Soul Favorites', 'A few soul tracks to sing along.')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM music_playlist);

-- - their tracks (by names, only for playlists w/o tracks)
INSERT INTO music_playlist_track("playlist_id", "track_id", "position", visibility)
SELECT p.id, t.id, v.pos, 'public' FROM (VALUES
  ('Morning Calm', 'Jap Man Sat Nam', 1),
  ('Morning Calm', 'Ek Ong Kaar', 2),
  ('Morning Calm', 'Servant of Peace', 3),
  ('Morning Calm', 'By Thy Grace', 4),
  ('Morning Calm', 'Gobinda Gobinda Hari Hari', 5),
  ('Morning Calm', 'Ong Namo', 6),
  ('Late Night Electronic', 'Honey', 1),
  ('Late Night Electronic', 'Find My Baby', 2),
  ('Late Night Electronic', 'Porcelain', 3),
  ('Late Night Electronic', 'Why Does My Heart Feel So Bad?', 4),
  ('Late Night Electronic', 'South Side', 5),
  ('Late Night Electronic', 'Rushing', 6),
  ('Late Night Electronic', 'Bodyrock', 7),
  ('Late Night Electronic', 'Natural Blues', 8),
  ('Soul Favorites', 'By Your Side', 1),
  ('Soul Favorites', 'Flow', 2),
  ('Soul Favorites', 'King of Sorrow', 3),
  ('Soul Favorites', 'Somebody Already Broke My Heart', 4),
  ('Soul Favorites', 'All About Our Love', 5)
) AS v(playlist, track, pos)
JOIN music_playlist p ON p.name = v.playlist
JOIN LATERAL (SELECT id FROM music_track WHERE name = v.track ORDER BY id LIMIT 1) t ON true
WHERE NOT EXISTS (SELECT 1 FROM music_playlist_track pt WHERE pt.playlist_id = p.id);

-- - the models
INSERT INTO evol_model(id, model) VALUES ('playlist', '{"id":"playlist","oid":19,"active":true,"position":40,"world":"music","icon":"playlist.svg","title":"Playlists","table":"music_playlist","name":"playlist","namePlural":"playlists","titleField":"name","noStats":true,"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":100,"width":100,"inMany":true,"inSearch":true},{"id":"description","column":"description","type":"textmultiline","label":"Description","maxLength":1000,"width":100,"height":3,"inMany":true,"inSearch":true}],"collections":[{"id":"tracks","icon":"music.svg","column":"playlist_id","orderBy":"position","object":"playlist_track","fields":["position","track"],"title":"Tracks"}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
INSERT INTO evol_model(id, model) VALUES ('playlist_track', '{"id":"playlist_track","oid":20,"active":true,"position":50,"world":"music","icon":"music.svg","title":"Playlist tracks","table":"music_playlist_track","name":"playlist track","namePlural":"playlist tracks","titleField":"track","noStats":true,"fields":[{"id":"playlist","type":"lov","label":"Playlist","column":"playlist_id","object":"playlist","required":true,"width":50,"inMany":true,"lovTable":"music_playlist","lovColumn":"name"},{"id":"track","type":"lov","label":"Track","column":"track_id","object":"track","required":true,"width":50,"inMany":true,"lovTable":"music_track","lovColumn":"name"},{"id":"position","type":"integer","label":"#","column":"position","min":1,"width":20,"inMany":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
-- - the playlists of a track (only if the model has no collections yet)
UPDATE evol_model SET model = jsonb_set(model::jsonb, '{collections}', '[{"id":"playlists","icon":"playlist.svg","column":"track_id","orderBy":"playlist_id","object":"playlist_track","fields":["playlist","position"],"title":"Playlists"}]'::jsonb)
  WHERE id = 'track' AND (model::jsonb -> 'collections') IS NULL;
