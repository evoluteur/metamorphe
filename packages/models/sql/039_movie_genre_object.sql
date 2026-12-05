/*
  Metamorphe :: 039_movie_genre_object.sql

  Genres of the movies as an object: model "genre" (table "movie_genre",
  w/ the collection "Movies"), and the field "genre" of the model "movie"
  is now a list of ids of genres (lov w/ isArray and object "genre"), as
  the actors. The table and the genres of 037 are kept (w/ the columns of
  the objects added). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - the genres (table of 037, or new)
CREATE TABLE IF NOT EXISTS movie_genre (
  id serial PRIMARY KEY,
  name text NOT NULL
);
ALTER TABLE movie_genre
  ADD COLUMN IF NOT EXISTS created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS created_by integer,
  ADD COLUMN IF NOT EXISTS updated_by integer,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('private', 'managed', 'public'));
ALTER TABLE movie_genre ALTER COLUMN visibility SET DEFAULT 'private';
COMMENT ON TABLE movie_genre IS 'Genres';
DROP TRIGGER IF EXISTS tr_u_movie_genre ON movie_genre;
CREATE TRIGGER tr_u_movie_genre BEFORE UPDATE ON movie_genre FOR EACH ROW EXECUTE PROCEDURE updated_at();

INSERT INTO movie_genre(id, name, visibility) VALUES
  (1, 'Action', 'public'),
  (2, 'Adventure', 'public'),
  (3, 'Animation', 'public'),
  (4, 'Comedy', 'public'),
  (5, 'Crime', 'public'),
  (6, 'Drama', 'public'),
  (7, 'Fantasy', 'public'),
  (8, 'Horror', 'public'),
  (9, 'Mystery', 'public'),
  (10, 'Romance', 'public'),
  (11, 'Sci-Fi', 'public'),
  (12, 'Thriller', 'public'),
  (13, 'Family', 'public'),
  (14, 'History', 'public'),
  (15, 'Biography', 'public'),
  (16, 'Sport', 'public')
ON CONFLICT (id) DO NOTHING;
SELECT setval(pg_get_serial_sequence('movie_genre', 'id'),
  (SELECT COALESCE(MAX(id), 1) FROM movie_genre));

-- - the models: "genre", and the field "genre" of "movie" (a link to genres)
INSERT INTO evol_model(id, model) VALUES ('genre', '{"id":"genre","oid":34,"active":true,"position":53,"world":"collections","icon":"movie.svg","title":"Movie Genres","table":"movie_genre","name":"genre","namePlural":"genres","titleField":"name","noStats":true,"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":100,"width":12,"inMany":true,"inSearch":true}],"collections":[{"id":"movies","title":"Movies","object":"movie","column":"genre_ids","icon":"movie.svg","orderBy":"title","fields":["title","year","director"]}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(
    CASE WHEN f ->> 'id' = 'genre'
      THEN '{"id":"genre","type":"lov","label":"Genre","help":"Genres of the movie (records of the object Genres).","column":"genre_ids","object":"genre","lovTable":"movie_genre","lovColumn":"name","isArray":true,"width":6,"inMany":true}'::jsonb
      ELSE f END
    ORDER BY i
  )
  FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS x(f, i)
))
WHERE id = 'movie'
  AND (model::jsonb -> 'fields') @> '[{"id": "genre"}]'::jsonb
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "genre", "object": "genre"}]'::jsonb;
