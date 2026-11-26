/*
  Metamorphe :: 013_models_title.sql

  The Designer model "evol_model" is called "Models" (was "Models (JSON)").
  Updates the model stored in the database (table "evol_model").
  Re-runnable. Restart the API after running it.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{title}', '"Models"')
WHERE id = 'evol_model'
  AND model->>'title' IS DISTINCT FROM 'Models';

RESET search_path;
