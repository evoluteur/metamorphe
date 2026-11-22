/*
  Metamorphe :: 013_favorites.sql

  Favorites: users flag records of any object as favorite (the star next to
  the title of a record). Creates the table "evol_favorite" (model
  "favorite") if it doesn't exist yet. Re-runnable. Run the seed of the
  models (004_seed_models) too, so the model "favorite" is in the database.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_favorite (
  id serial PRIMARY KEY,
  title text,
  entity text NOT NULL,
  record_id integer NOT NULL,
  created_at timestamp without time zone DEFAULT timezone('utc', now()),
  updated_at timestamp without time zone DEFAULT timezone('utc', now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_favorite IS 'Favorites';

-- - once per user and record
CREATE UNIQUE INDEX IF NOT EXISTS evol_favorite_user_record ON evol_favorite (created_by, entity, record_id);
