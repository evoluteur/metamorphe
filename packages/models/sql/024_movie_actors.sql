/*
  Metamorphe :: 024_movie_actors.sql

  Actors of the movies: table "movie_actor" (model "actor", w/ the
  collection "Movies"), and the field "actors" of the model "movie": a list
  of ids of actors (lov w/ isArray and object "actor"), column
  "movie"."actor_ids" (integer[], GIN index). Demo actors (if there are
  none yet), linked to the demo movies by their titles (movies w/o actors
  only). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - the actors
CREATE TABLE IF NOT EXISTS movie_actor (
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
COMMENT ON TABLE movie_actor IS 'Actors';
DROP TRIGGER IF EXISTS tr_u_movie_actor ON movie_actor;
CREATE TRIGGER tr_u_movie_actor BEFORE UPDATE ON movie_actor FOR EACH ROW EXECUTE PROCEDURE updated_at();

INSERT INTO movie_actor("name", "born", "country", visibility)
SELECT v.name, v.born, v.country, 'public' FROM (VALUES
  ('Will Smith', 1968, 'USA'),
  ('Vin Diesel', 1967, 'USA'),
  ('Kate Beckinsale', 1973, 'UK'),
  ('Bradley Cooper', 1975, 'USA'),
  ('Tom Hanks', 1956, 'USA'),
  ('Halle Berry', 1966, 'USA'),
  ('Hugo Weaving', 1960, 'Australia'),
  ('Dane DeHaan', 1986, 'USA'),
  ('Cara Delevingne', 1992, 'UK'),
  ('Gal Gadot', 1985, 'Israel'),
  ('Ashton Kutcher', 1978, 'USA'),
  ('Nathan Fillion', 1971, 'Canada'),
  ('Jeff Bridges', 1949, 'USA'),
  ('Meryl Streep', 1949, 'USA'),
  ('Rosa Salazar', 1985, 'USA'),
  ('Matthew Broderick', 1962, 'USA'),
  ('Sigourney Weaver', 1949, 'USA'),
  ('Mila Kunis', 1983, 'USA'),
  ('Channing Tatum', 1980, 'USA'),
  ('Tye Sheridan', 1996, 'USA'),
  ('Jude Law', 1972, 'UK'),
  ('Jennifer Jason Leigh', 1962, 'USA'),
  ('Pedro Pascal', 1975, 'Chile'),
  ('Anna Paquin', 1982, 'Canada'),
  ('Emilia Clarke', 1986, 'UK'),
  ('Leonardo DiCaprio', 1974, 'USA'),
  ('Jennifer Lawrence', 1990, 'USA'),
  ('Jared Harris', 1961, 'UK'),
  ('Lee Pace', 1979, 'USA'),
  ('Keanu Reeves', 1964, 'Canada'),
  ('Carrie-Anne Moss', 1967, 'Canada'),
  ('Rufus Sewell', 1967, 'UK'),
  ('Ethan Hawke', 1970, 'USA'),
  ('Uma Thurman', 1970, 'USA'),
  ('Joel Kinnaman', 1979, 'Sweden'),
  ('Harrison Ford', 1942, 'USA'),
  ('Natalie Portman', 1981, 'USA'),
  ('Bruce Willis', 1955, 'USA'),
  ('Milla Jovovich', 1975, 'USA'),
  ('Mark Hamill', 1951, 'USA'),
  ('Carrie Fisher', 1956, 'USA'),
  ('Sam Worthington', 1976, 'Australia'),
  ('Zoe Saldaña', 1978, 'USA'),
  ('Timothée Chalamet', 1995, 'USA'),
  ('Zendaya', 1996, 'USA'),
  ('Tom Hardy', 1977, 'UK'),
  ('Elliot Page', 1987, 'Canada'),
  ('Ella Purnell', 1996, 'UK'),
  ('Kurt Russell', 1951, 'USA'),
  ('Asa Butterfield', 1997, 'UK'),
  ('Chris Pratt', 1979, 'USA'),
  ('Hugh Jackman', 1968, 'Australia'),
  ('Taylor Kitsch', 1981, 'Canada'),
  ('Robert Sheehan', 1988, 'Ireland'),
  ('Benedict Cumberbatch', 1976, 'UK'),
  ('Robert Downey Jr.', 1965, 'USA'),
  ('Ewan McGregor', 1971, 'UK'),
  ('Scarlett Johansson', 1984, 'USA'),
  ('Denzel Washington', 1954, 'USA'),
  ('Tom Cruise', 1962, 'USA'),
  ('Audrey Tautou', 1976, 'France'),
  ('Fanny Ardant', 1949, 'France')
) AS v(name, born, country)
WHERE NOT EXISTS (SELECT 1 FROM movie_actor);

-- - the actors of the movies (ids of "movie_actor")
ALTER TABLE movie ADD COLUMN IF NOT EXISTS actor_ids integer[];
COMMENT ON COLUMN movie.actor_ids IS 'Actors';
CREATE INDEX IF NOT EXISTS idx_movie_actor_ids ON movie USING gin (actor_ids);

-- - demo movies: their actors (by names, in this order)
UPDATE movie m SET actor_ids = (
  SELECT array_agg(a.id ORDER BY n.ord)
  FROM unnest(v.names) WITH ORDINALITY AS n(name, ord)
  JOIN movie_actor a ON a.name = n.name
)
FROM (VALUES
  ('I Am Legend', ARRAY['Will Smith']),
  ('The Chronicles of Riddick', ARRAY['Vin Diesel']),
  ('Underworld', ARRAY['Kate Beckinsale']),
  ('Limitless', ARRAY['Bradley Cooper']),
  ('Cloud Atlas', ARRAY['Tom Hanks', 'Halle Berry', 'Hugo Weaving']),
  ('Valerian and the City of a Thousand Planets', ARRAY['Dane DeHaan', 'Cara Delevingne']),
  ('Wonder Woman', ARRAY['Gal Gadot']),
  ('The Butterfly Effect', ARRAY['Ashton Kutcher']),
  ('Serenity', ARRAY['Nathan Fillion']),
  ('The Giver', ARRAY['Jeff Bridges', 'Meryl Streep']),
  ('Alita: Battle Angel', ARRAY['Rosa Salazar']),
  ('WarGames', ARRAY['Matthew Broderick']),
  ('Alien', ARRAY['Sigourney Weaver']),
  ('Jupiter Ascending', ARRAY['Mila Kunis', 'Channing Tatum']),
  ('Ready Player One', ARRAY['Tye Sheridan']),
  ('eXistenZ', ARRAY['Jude Law', 'Jennifer Jason Leigh']),
  ('The Mandalorian', ARRAY['Pedro Pascal']),
  ('True Blood', ARRAY['Anna Paquin']),
  ('Game of Thrones', ARRAY['Emilia Clarke']),
  ('Don''t Look Up', ARRAY['Leonardo DiCaprio', 'Jennifer Lawrence', 'Meryl Streep']),
  ('Foundation', ARRAY['Jared Harris', 'Lee Pace']),
  ('Matrix', ARRAY['Keanu Reeves', 'Carrie-Anne Moss', 'Hugo Weaving']),
  ('Dark City', ARRAY['Rufus Sewell']),
  ('Gattaca', ARRAY['Ethan Hawke', 'Uma Thurman', 'Jude Law']),
  ('Altered Carbon', ARRAY['Joel Kinnaman']),
  ('Blade Runner', ARRAY['Harrison Ford']),
  ('V for Vendetta', ARRAY['Natalie Portman', 'Hugo Weaving']),
  ('The Fifth Element', ARRAY['Bruce Willis', 'Milla Jovovich']),
  ('Star Wars', ARRAY['Mark Hamill', 'Harrison Ford', 'Carrie Fisher']),
  ('Avatar', ARRAY['Sam Worthington', 'Zoe Saldaña', 'Sigourney Weaver']),
  ('Dune', ARRAY['Timothée Chalamet', 'Zendaya']),
  ('K-PAX', ARRAY['Jeff Bridges']),
  ('Inception', ARRAY['Leonardo DiCaprio', 'Tom Hardy', 'Elliot Page']),
  ('Fallout', ARRAY['Ella Purnell']),
  ('Stargate', ARRAY['Kurt Russell']),
  ('Ender''s Game', ARRAY['Asa Butterfield', 'Harrison Ford']),
  ('Guardians of the Galaxy', ARRAY['Chris Pratt', 'Zoe Saldaña', 'Vin Diesel', 'Bradley Cooper', 'Lee Pace']),
  ('X-Men', ARRAY['Hugh Jackman', 'Halle Berry', 'Anna Paquin']),
  ('John Carter', ARRAY['Taylor Kitsch']),
  ('Umbrella Academy', ARRAY['Elliot Page', 'Robert Sheehan']),
  ('TRON', ARRAY['Jeff Bridges']),
  ('Doctor Strange', ARRAY['Benedict Cumberbatch']),
  ('Iron Man', ARRAY['Robert Downey Jr.']),
  ('The Island', ARRAY['Ewan McGregor', 'Scarlett Johansson']),
  ('Déjà Vu', ARRAY['Denzel Washington']),
  ('Minority Report', ARRAY['Tom Cruise']),
  ('Amélie', ARRAY['Audrey Tautou']),
  ('Ridicule', ARRAY['Fanny Ardant'])
) AS v(title, names)
WHERE m.title = v.title AND m.actor_ids IS NULL;

-- - the models: "actor", and the field "actors" of "movie"
INSERT INTO evol_model(id, model) VALUES ('actor', '{"id":"actor","oid":26,"active":true,"position":51,"world":"organizer","icon":"actor.svg","title":"Actors","table":"movie_actor","name":"actor","namePlural":"actors","titleField":"name","fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":200,"width":62,"inMany":true,"inSearch":true},{"id":"born","type":"integer","label":"Born","help":"Year of birth.","column":"born","width":19,"inMany":true},{"id":"country","type":"text","label":"Country","column":"country","maxLength":100,"width":19,"inMany":true,"inSearch":true},{"id":"notes","type":"textmultiline","label":"Notes","column":"notes","width":100,"height":4,"inSearch":true}],"collections":[{"id":"movies","title":"Movies","object":"movie","column":"actor_ids","icon":"movie.svg","orderBy":"title","fields":["title","year","director"]}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{fields}',
  (model::jsonb -> 'fields') || jsonb_build_array('{"id":"actors","type":"lov","label":"Actors","help":"Actors of the movie (records of the object Actors).","column":"actor_ids","object":"actor","lovTable":"movie_actor","lovColumn":"name","isArray":true,"width":100,"inMany":true}'::jsonb)
)
WHERE id = 'movie'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "actors"}]'::jsonb;
