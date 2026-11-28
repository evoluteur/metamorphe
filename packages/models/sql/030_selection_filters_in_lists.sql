/*
  Metamorphe :: 030_selection_filters_in_lists.sql

  Selections: the field "filters" is in lists (inMany), so the API sends
  it w/ the list of selections: the menu and the list of selections open
  the filtered lists. Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{fields}',
  (
    SELECT jsonb_agg(
      CASE WHEN f ->> 'id' = 'filters' THEN f || '{"inMany": true}'::jsonb ELSE f END
      ORDER BY ord
    )
    FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS e(f, ord)
  )
)
WHERE id = 'selection'
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(model::jsonb -> 'fields') f
    WHERE f ->> 'id' = 'filters' AND (f ->> 'inMany') IS DISTINCT FROM 'true'
  );
