/*
  Metamorphe :: 010_comment_edited_at.sql

  Comments can be edited by their author: the column "edited_at" is set when
  they are (null if never edited). Creates the table "evol_comment" if it
  doesn't exist yet. Re-runnable. Run the seed of the models (004_seed_models)
  too so the model "comment" in the database has the field.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_comment (
  id serial PRIMARY KEY,
  body text NOT NULL,
  entity text NOT NULL,
  record_id integer NOT NULL,
  edited_at timestamp without time zone,
  created_at timestamp without time zone DEFAULT timezone('utc', now()),
  updated_at timestamp without time zone DEFAULT timezone('utc', now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);

-- - table already there: add the column
ALTER TABLE evol_comment ADD COLUMN IF NOT EXISTS edited_at timestamp without time zone;

CREATE INDEX IF NOT EXISTS evol_comment_record ON evol_comment (entity, record_id);
