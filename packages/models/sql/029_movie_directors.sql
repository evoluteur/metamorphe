/*
  Metamorphe :: 029_movie_directors.sql

  Directors of the movies: table "movie_director" (model "director", w/ the
  collection "Movies"), and the field "director" of the model "movie" is now
  a link to a director (lov w/ object "director"), column
  "movie"."director_id". The names of the old text column "director" (if
  any) become directors. Demo directors (if there are none yet), linked to
  the demo movies by their titles (movies w/o director only). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - the directors
CREATE TABLE IF NOT EXISTS movie_director (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "born" integer,
  "country" text,
  "notes" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE movie_director IS 'Directors';
DROP TRIGGER IF EXISTS tr_u_movie_director ON movie_director;
CREATE TRIGGER tr_u_movie_director BEFORE UPDATE ON movie_director FOR EACH ROW EXECUTE PROCEDURE updated_at();

INSERT INTO movie_director("name", "born", "country", visibility)
SELECT v.name, v.born, v.country, 'public' FROM (VALUES
  ('Francis Lawrence', 1971, 'USA'),
  ('Andrew Stanton', 1965, 'USA'),
  ('David Twohy', 1955, 'USA'),
  ('Len Wiseman', 1973, 'USA'),
  ('Richard Schenkman', NULL::integer, 'USA'),
  ('Neil Burger', 1963, 'USA'),
  ('The Wachowskis', NULL::integer, 'USA'),
  ('Luc Besson', 1959, 'France'),
  ('Patty Jenkins', 1971, 'USA'),
  ('Eric Bress', NULL::integer, 'USA'),
  ('Joss Whedon', 1964, 'USA'),
  ('Phillip Noyce', 1950, 'Australia'),
  ('Robert Rodriguez', 1968, 'USA'),
  ('John Badham', 1939, 'UK'),
  ('Ridley Scott', 1937, 'UK'),
  ('Mamoru Oshii', 1951, 'Japan'),
  ('Steven Spielberg', 1946, 'USA'),
  ('David Cronenberg', 1943, 'Canada'),
  ('Adam McKay', 1968, 'USA'),
  ('Alex Proyas', 1963, 'Australia'),
  ('Andrew Niccol', 1964, 'New Zealand'),
  ('James McTeigue', 1967, 'Australia'),
  ('George Lucas', 1944, 'USA'),
  ('James Cameron', 1954, 'Canada'),
  ('Denis Villeneuve', 1967, 'Canada'),
  ('Iain Softley', 1956, 'UK'),
  ('Christopher Nolan', 1970, 'UK'),
  ('Roland Emmerich', 1955, 'Germany'),
  ('Gavin Hood', 1963, 'South Africa'),
  ('James Gunn', 1966, 'USA'),
  ('Bryan Singer', 1965, 'USA'),
  ('Steven Lisberger', 1951, 'USA'),
  ('Katsuhiro Otomo', 1954, 'Japan'),
  ('Scott Derrickson', 1966, 'USA'),
  ('Jon Favreau', 1966, 'USA'),
  ('Michael Bay', 1965, 'USA'),
  ('Tony Scott', 1944, 'UK'),
  ('Jean-Pierre Jeunet', 1953, 'France'),
  ('Patrice Leconte', 1947, 'France'),
  ('Coline Serreau', 1947, 'France'),
  ('Josiane Balasko', 1950, 'France'),
  ('Francis Veber', 1937, 'France'),
  ('Olivier Nakache & Éric Toledano', NULL::integer, 'France'),
  ('Étienne Chatiliez', 1952, 'France'),
  ('Jean-Jacques Annaud', 1943, 'France'),
  ('Yves Robert', 1920, 'France'),
  ('René Laloux', 1929, 'France'),
  ('Jean-Marie Poiré', 1945, 'France'),
  ('Jean-Paul Rappeneau', 1932, 'France')
) AS v(name, born, country)
WHERE NOT EXISTS (SELECT 1 FROM movie_director);

-- - the director of the movies (id in "movie_director")
ALTER TABLE movie ADD COLUMN IF NOT EXISTS director_id integer REFERENCES movie_director(id);
COMMENT ON COLUMN movie.director_id IS 'Director';
CREATE INDEX IF NOT EXISTS idx_movie_director_id ON movie (director_id);

-- - the old text column "director" (if any): its names become directors
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'movie' AND column_name = 'director'
  ) THEN
    INSERT INTO movie_director("name", visibility)
    SELECT DISTINCT trim(m.director), 'public' FROM movie m
    WHERE trim(coalesce(m.director, '')) <> ''
      AND NOT EXISTS (SELECT 1 FROM movie_director d WHERE d.name = trim(m.director));
    UPDATE movie m SET director_id = d.id
    FROM movie_director d
    WHERE m.director_id IS NULL AND d.name = trim(m.director);
  END IF;
END $$;

-- - demo movies: their director (by name)
UPDATE movie m SET director_id = d.id
FROM (VALUES
  ('I Am Legend', 'Francis Lawrence'),
  ('WALL·E', 'Andrew Stanton'),
  ('The Chronicles of Riddick', 'David Twohy'),
  ('Underworld', 'Len Wiseman'),
  ('The Man from Earth', 'Richard Schenkman'),
  ('Limitless', 'Neil Burger'),
  ('Cloud Atlas', 'The Wachowskis'),
  ('Valerian and the City of a Thousand Planets', 'Luc Besson'),
  ('Wonder Woman', 'Patty Jenkins'),
  ('The Butterfly Effect', 'Eric Bress'),
  ('Serenity', 'Joss Whedon'),
  ('The Giver', 'Phillip Noyce'),
  ('Alita: Battle Angel', 'Robert Rodriguez'),
  ('WarGames', 'John Badham'),
  ('Alien', 'Ridley Scott'),
  ('Jupiter Ascending', 'The Wachowskis'),
  ('Avalon', 'Mamoru Oshii'),
  ('Ready Player One', 'Steven Spielberg'),
  ('eXistenZ', 'David Cronenberg'),
  ('Don''t Look Up', 'Adam McKay'),
  ('Matrix', 'The Wachowskis'),
  ('Dark City', 'Alex Proyas'),
  ('Gattaca', 'Andrew Niccol'),
  ('Blade Runner', 'Ridley Scott'),
  ('V for Vendetta', 'James McTeigue'),
  ('The Fifth Element', 'Luc Besson'),
  ('Star Wars', 'George Lucas'),
  ('Avatar', 'James Cameron'),
  ('Dune', 'Denis Villeneuve'),
  ('K-PAX', 'Iain Softley'),
  ('Inception', 'Christopher Nolan'),
  ('Stargate', 'Roland Emmerich'),
  ('Ender''s Game', 'Gavin Hood'),
  ('Guardians of the Galaxy', 'James Gunn'),
  ('X-Men', 'Bryan Singer'),
  ('John Carter', 'Andrew Stanton'),
  ('TRON', 'Steven Lisberger'),
  ('Ghost in the Shell', 'Mamoru Oshii'),
  ('Akira', 'Katsuhiro Otomo'),
  ('Doctor Strange', 'Scott Derrickson'),
  ('Iron Man', 'Jon Favreau'),
  ('The Island', 'Michael Bay'),
  ('Déjà Vu', 'Tony Scott'),
  ('Minority Report', 'Steven Spielberg'),
  ('Amélie', 'Jean-Pierre Jeunet'),
  ('Ridicule', 'Patrice Leconte'),
  ('La belle verte', 'Coline Serreau'),
  ('Gazon maudit', 'Josiane Balasko'),
  ('Le dîner de cons', 'Francis Veber'),
  ('Intouchables', 'Olivier Nakache & Éric Toledano'),
  ('La vie est un long fleuve tranquille', 'Étienne Chatiliez'),
  ('La guerre du feu', 'Jean-Jacques Annaud'),
  ('La cité des enfants perdus', 'Jean-Pierre Jeunet'),
  ('Nikita', 'Luc Besson'),
  ('Angel-A', 'Luc Besson'),
  ('Le Grand Blond avec une chaussure noire', 'Yves Robert'),
  ('La Planète Sauvage', 'René Laloux'),
  ('Le Père Noël est une ordure', 'Jean-Marie Poiré'),
  ('Le Grand Bleu', 'Luc Besson'),
  ('Cyrano de Bergerac', 'Jean-Paul Rappeneau')
) AS v(title, name)
JOIN movie_director d ON d.name = v.name
WHERE m.title = v.title AND m.director_id IS NULL;

-- - the models: "director", and the field "director" of "movie" (a link)
INSERT INTO evol_model(id, model) VALUES ('director', '{"id":"director","oid":32,"active":true,"position":52,"world":"organizer","icon":"director.svg","title":"Directors","table":"movie_director","name":"director","namePlural":"directors","titleField":"name","fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":200,"width":62,"inMany":true,"inSearch":true},{"id":"born","type":"integer","label":"Born","help":"Year of birth.","column":"born","width":19,"inMany":true},{"id":"country","type":"text","label":"Country","column":"country","maxLength":100,"width":19,"inMany":true,"inSearch":true},{"id":"notes","type":"textmultiline","label":"Notes","column":"notes","width":100,"height":4,"inSearch":true}],"collections":[{"id":"movies","title":"Movies","object":"movie","column":"director_id","icon":"movie.svg","orderBy":"title","fields":["title","year","actors"]}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{fields}',
  (
    SELECT jsonb_agg(
      CASE WHEN f ->> 'id' = 'director' THEN '{"id":"director","type":"lov","label":"Director","help":"Director of the movie (record of the object Directors).","column":"director_id","object":"director","lovTable":"movie_director","lovColumn":"name","width":50,"inMany":true}'::jsonb ELSE f END
      ORDER BY ord
    )
    FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS e(f, ord)
  )
)
WHERE id = 'movie'
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(model::jsonb -> 'fields') f
    WHERE f ->> 'id' = 'director' AND f ->> 'object' IS DISTINCT FROM 'director'
  );

