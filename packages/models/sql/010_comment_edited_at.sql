/*
  Metamorphe :: 010_comment_edited_at.sql

  Comments can be edited by their author: the column "edited_at" is set when
  they are (null if never edited). Re-runnable. Run the seed of the models
  (004_seed_models) too so the model "comment" in the database has the field.
*/
SET search_path TO metamorphe;

ALTER TABLE evol_comment ADD COLUMN IF NOT EXISTS edited_at timestamp without time zone;
