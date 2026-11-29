/*
  Metamorphe :: 036_born_year_format.sql

  Years of birth of the actors and directors shown w/o a thousands
  separator (format "year": 1962, not 1,962), also in their charts.
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(
    CASE WHEN f ->> 'id' = 'born'
      THEN f || '{"format": "year"}'::jsonb
      ELSE f END
    ORDER BY i
  )
  FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS x(f, i)
))
WHERE id IN ('actor', 'director');
