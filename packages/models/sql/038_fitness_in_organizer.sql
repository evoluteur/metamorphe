/*
  Metamorphe :: 038_fitness_in_organizer.sql

  The gym tracker (exercises, workouts, sets) is in the app "Organizer"
  (world "organizer"), not in its own app "Fitness". Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{world}', '"organizer"')
WHERE id IN ('exercise', 'workout', 'workout_set')
  AND model::jsonb ->> 'world' = 'fitness';
