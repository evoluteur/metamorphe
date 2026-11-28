/*
  Metamorphe :: 023_contact_tabs.sql

  Address book (model "contact"): its groups in tabs. "Identity" and
  "Contact Info" stay above the tabs; "Address" and "Misc." are in 2 tabs
  (full width). Only if the model has its 4 panels and no tabs yet (the
  fields of the panels are kept). Re-runnable.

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
    '{"type": "tab", "label": "Address"}'::jsonb,
    jsonb_set(model::jsonb -> 'groups' -> 2, '{width}', '100'::jsonb),
    '{"type": "tab", "label": "Misc."}'::jsonb,
    jsonb_set(model::jsonb -> 'groups' -> 3, '{width}', '100'::jsonb)
  )
)
WHERE id = 'contact'
  AND jsonb_array_length(model::jsonb -> 'groups') = 4
  AND NOT (model::jsonb -> 'groups') @> '[{"type": "tab"}]'::jsonb;
