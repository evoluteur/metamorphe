/*
  Metamorphe :: 037_movie_genre.sql

  Genres of the movies: the field "genre" of the model "movie", a list of
  values w/ many values (lov w/ isArray), column "movie"."genre_ids"
  (integer[], GIN index), values in the table "movie_genre". Genres of the
  demo movies (as on IMDb), for the movies w/o genres. Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - the genres (list of values)
CREATE TABLE IF NOT EXISTS movie_genre (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO movie_genre(id, name) VALUES
  (1, 'Action'),
  (2, 'Adventure'),
  (3, 'Animation'),
  (4, 'Comedy'),
  (5, 'Crime'),
  (6, 'Drama'),
  (7, 'Fantasy'),
  (8, 'Horror'),
  (9, 'Mystery'),
  (10, 'Romance'),
  (11, 'Sci-Fi'),
  (12, 'Thriller'),
  (13, 'Family'),
  (14, 'History'),
  (15, 'Biography'),
  (16, 'Sport')
ON CONFLICT (id) DO NOTHING;
SELECT setval(pg_get_serial_sequence('movie_genre', 'id'),
  (SELECT COALESCE(MAX(id), 1) FROM movie_genre));

-- - the genres of the movies (ids of "movie_genre")
ALTER TABLE movie ADD COLUMN IF NOT EXISTS genre_ids integer[];
COMMENT ON COLUMN movie.genre_ids IS 'Genre';
CREATE INDEX IF NOT EXISTS idx_movie_genre_ids ON movie USING gin (genre_ids);

-- - demo movies: their genres (by title, as on IMDb), movies w/o genres only
UPDATE movie m SET genre_ids = v.genres
FROM (VALUES
  ('I Am Legend', ARRAY[1,6,8]),
  ('WALL·E', ARRAY[3,2,13]),
  ('The Chronicles of Riddick', ARRAY[1,2,11]),
  ('The Power', ARRAY[6,11]),
  ('The Boys', ARRAY[1,4,5]),
  ('Underworld', ARRAY[1,7,12]),
  ('The Man from Earth', ARRAY[6,7,11]),
  ('Limitless', ARRAY[9,11,12]),
  ('Cloud Atlas', ARRAY[6,9,11]),
  ('Valerian and the City of a Thousand Planets', ARRAY[1,2,7]),
  ('Wonder Woman', ARRAY[1,2,7]),
  ('The Butterfly Effect', ARRAY[6,11,12]),
  ('Sense8', ARRAY[6,9,11]),
  ('Serenity', ARRAY[1,2,11]),
  ('Arcane', ARRAY[3,1,2]),
  ('The Giver', ARRAY[6,10,11]),
  ('Alita: Battle Angel', ARRAY[1,2,11]),
  ('WarGames', ARRAY[11,12]),
  ('Alien', ARRAY[8,11]),
  ('Jupiter Ascending', ARRAY[1,2,11]),
  ('Avalon', ARRAY[1,6,7]),
  ('Ready Player One', ARRAY[1,2,11]),
  ('eXistenZ', ARRAY[8,11,12]),
  ('The Mandalorian', ARRAY[1,2,7]),
  ('True Blood', ARRAY[6,7,9]),
  ('Game of Thrones', ARRAY[1,2,6]),
  ('Heroes', ARRAY[6,11,12]),
  ('Don''t Look Up', ARRAY[4,6,11]),
  ('Foundation', ARRAY[6,11]),
  ('Matrix', ARRAY[1,11]),
  ('Dark City', ARRAY[9,11,12]),
  ('Gattaca', ARRAY[6,11,12]),
  ('Altered Carbon', ARRAY[1,6,11]),
  ('Blade Runner', ARRAY[1,6,11]),
  ('V for Vendetta', ARRAY[1,6,11]),
  ('The Fifth Element', ARRAY[1,2,11]),
  ('Star Wars', ARRAY[1,2,7]),
  ('Avatar', ARRAY[1,2,7]),
  ('Dune', ARRAY[1,2,6]),
  ('K-PAX', ARRAY[6,11]),
  ('Inception', ARRAY[1,2,11]),
  ('Fallout', ARRAY[1,2,6]),
  ('3 Body Problem', ARRAY[2,6,9]),
  ('Stargate', ARRAY[1,2,11]),
  ('Ender''s Game', ARRAY[1,2,11]),
  ('Guardians of the Galaxy', ARRAY[1,2,4]),
  ('X-Men', ARRAY[1,2,11]),
  ('John Carter', ARRAY[1,2,11]),
  ('Abigail', ARRAY[2,7]),
  ('Umbrella Academy', ARRAY[1,2,4]),
  ('TRON', ARRAY[1,2,11]),
  ('Ghost in the Shell', ARRAY[3,1,5]),
  ('Akira', ARRAY[3,1,6]),
  ('Doctor Strange', ARRAY[1,2,7]),
  ('Iron Man', ARRAY[1,2,11]),
  ('The Island', ARRAY[1,2,11]),
  ('Déjà Vu', ARRAY[1,5,11]),
  ('Minority Report', ARRAY[1,5,9]),
  ('Amélie', ARRAY[4,10]),
  ('Ridicule', ARRAY[4,6,14]),
  ('La belle verte', ARRAY[4,11]),
  ('Gazon maudit', ARRAY[4,10]),
  ('Le dîner de cons', ARRAY[4]),
  ('Intouchables', ARRAY[15,4,6]),
  ('La vie est un long fleuve tranquille', ARRAY[4]),
  ('La guerre du feu', ARRAY[2,6]),
  ('La cité des enfants perdus', ARRAY[7,11]),
  ('Nikita', ARRAY[1,5,12]),
  ('Angel-A', ARRAY[4,6,7]),
  ('Le Grand Blond avec une chaussure noire', ARRAY[4,12]),
  ('La Planète Sauvage', ARRAY[3,11]),
  ('La Révolution', ARRAY[6,7,14]),
  ('Le Père Noël est une ordure', ARRAY[4,5]),
  ('Le Grand Bleu', ARRAY[2,6,16]),
  ('Cyrano de Bergerac', ARRAY[4,6,10])
) AS v(title, genres)
WHERE m.title = v.title AND m.genre_ids IS NULL;

-- - the model: the field "genre" of "movie", after "year"
UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(x.f ORDER BY x.i, x.k)
  FROM (
    SELECT f, i, 0 AS k
    FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS e(f, i)
    UNION ALL
    -- - the new field: right after "year" (or last if there is no "year")
    SELECT '{"id":"genre","type":"lov","label":"Genre","help":"Genres of the movie (one or several).","column":"genre_ids","lovTable":"movie_genre","isArray":true,"width":6,"inMany":true,"list":[{"id":1,"text":"Action"},{"id":2,"text":"Adventure"},{"id":3,"text":"Animation"},{"id":4,"text":"Comedy"},{"id":5,"text":"Crime"},{"id":6,"text":"Drama"},{"id":7,"text":"Fantasy"},{"id":8,"text":"Horror"},{"id":9,"text":"Mystery"},{"id":10,"text":"Romance"},{"id":11,"text":"Sci-Fi"},{"id":12,"text":"Thriller"},{"id":13,"text":"Family"},{"id":14,"text":"History"},{"id":15,"text":"Biography"},{"id":16,"text":"Sport"}]}'::jsonb,
      COALESCE(
        (SELECT i FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS y(f, i)
         WHERE f ->> 'id' = 'year'),
        jsonb_array_length(model::jsonb -> 'fields')
      ),
      1
  ) AS x(f, i, k)
))
WHERE id = 'movie'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "genre"}]'::jsonb;
