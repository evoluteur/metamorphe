/*
  Metamorphe :: 014_tags.sql

  Tags on the records of any object. Creates the table "evol_tag" (model
  "tag") if it doesn't exist yet. Re-runnable. Run the seed of the models
  (004_seed_models) too, so the model "tag" is in the database.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_tag (
  id serial PRIMARY KEY,
  name text NOT NULL,
  entity text NOT NULL,
  record_id integer NOT NULL,
  created_at timestamp without time zone DEFAULT timezone('utc', now()),
  updated_at timestamp without time zone DEFAULT timezone('utc', now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_tag IS 'Tags';

-- - once per record (not case sensitive), and the records w/ a tag
CREATE UNIQUE INDEX IF NOT EXISTS evol_tag_record_name ON evol_tag (entity, record_id, lower(name));
CREATE INDEX IF NOT EXISTS evol_tag_name ON evol_tag (entity, lower(name));
