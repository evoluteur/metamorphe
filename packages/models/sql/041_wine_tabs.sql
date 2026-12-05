/*
  Metamorphe :: 041_wine_tabs.sql

  Wine cellar (model "winecellar"): its groups in tabs. "Wine" and
  "Bottle label" stay above the tabs; then 3 tabs: "Purchase", "Drinking"
  (panels "Drinking" and "Score") and "Comments". Only if the model has its
  6 panels and no tabs yet (the panels are kept as they are). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{groups}',
  jsonb_build_array(
    model::jsonb -> 'groups' -> 0,
    model::jsonb -> 'groups' -> 1,
    '{"type": "tab", "label": "Purchase"}'::jsonb,
    model::jsonb -> 'groups' -> 2,
    '{"type": "tab", "label": "Drinking"}'::jsonb,
    model::jsonb -> 'groups' -> 3,
    model::jsonb -> 'groups' -> 4,
    '{"type": "tab", "label": "Comments"}'::jsonb,
    model::jsonb -> 'groups' -> 5
  )
)
WHERE id = 'winecellar'
  AND jsonb_array_length(model::jsonb -> 'groups') = 6
  AND NOT (model::jsonb -> 'groups') @> '[{"type": "tab"}]'::jsonb;
