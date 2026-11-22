/*
  Metamorphe :: 012_movie_language_flags.sql

  The languages of the movies have a flag icon (field "language" with
  lovIcon). Adds the column "icon" to the table of languages and fills it.
  Re-runnable. Run the seed of the models too (004_seed_models) so the model
  in the database has the icons.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

ALTER TABLE movie_language ADD COLUMN IF NOT EXISTS icon text;

UPDATE movie_language SET icon = 'flags/us.png' WHERE id = 1;
UPDATE movie_language SET icon = 'flags/fr.png' WHERE id = 2;
