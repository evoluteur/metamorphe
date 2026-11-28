/*
  Metamorphe :: 025_field_widget.sql

  Fields can have an input ("widget"): "slider" for integer and decimal
  fields w/ min and max. Adds the property "Input" to the model "field" of
  the Designer (panel "Layout"), to set it in "Edit fields". Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(
  jsonb_set(
    model::jsonb,
    '{fields}',
    (model::jsonb -> 'fields') || jsonb_build_array(jsonb_build_object(
      'id', 'widget',
      'label', 'Input',
      'type', 'lov',
      'list', '[{"id": "slider", "text": "Slider"}]'::jsonb,
      'width', 100,
      'help', 'Slider: for integer and decimal fields w/ min and max.'
    ))
  ),
  '{groups}',
  (
    SELECT jsonb_agg(
      CASE WHEN g ->> 'label' = 'Layout'
        THEN jsonb_set(g, '{fields}', (g -> 'fields') || '["widget"]'::jsonb)
        ELSE g END
      ORDER BY i
    )
    FROM jsonb_array_elements(model::jsonb -> 'groups') WITH ORDINALITY AS x(g, i)
  )
)
WHERE id = 'field'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "widget"}]'::jsonb;
