/*
  Metamorphe :: 032_width_columns.sql

  The width of fields and groups (panels) is now in columns of a grid of
  12 (1 to 12) instead of a % (1 to 100). Converts the widths of the stored
  models (more than 12: a %), and the property "Width" of the model "field"
  of the Designer (1 to 12). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - number from a JSON value, or null if it isn't one (as in 006)
CREATE OR REPLACE FUNCTION evol_num(v text) RETURNS numeric
  LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN v ~ '^-?[0-9]+(\.[0-9]+)?$' THEN v::numeric END $$;

-- - a field or group w/ its width in columns (a width in % is converted)
CREATE OR REPLACE FUNCTION evol_width_cols(o jsonb) RETURNS jsonb
  LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN evol_num(o ->> 'width') > 12
  THEN jsonb_set(o, '{width}', to_jsonb(
    greatest(1, least(12, round(evol_num(o ->> 'width') * 12 / 100)))::int))
  ELSE o END $$;

-- - elements of an array of a model (fields or groups) w/ their width in columns
CREATE OR REPLACE FUNCTION evol_widths_cols(a jsonb) RETURNS jsonb
  LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN jsonb_typeof(a) = 'array' THEN (
    SELECT coalesce(jsonb_agg(evol_width_cols(e) ORDER BY i), '[]'::jsonb)
    FROM jsonb_array_elements(a) WITH ORDINALITY AS x(e, i)
  ) END $$;

UPDATE evol_model
SET model = model::jsonb
  || CASE WHEN jsonb_typeof(model::jsonb -> 'fields') = 'array'
    THEN jsonb_build_object('fields', evol_widths_cols(model::jsonb -> 'fields'))
    ELSE '{}'::jsonb END
  || CASE WHEN jsonb_typeof(model::jsonb -> 'groups') = 'array'
    THEN jsonb_build_object('groups', evol_widths_cols(model::jsonb -> 'groups'))
    ELSE '{}'::jsonb END
WHERE model::jsonb @? '$.fields[*] ? (@.width.double() > 12)'
   OR model::jsonb @? '$.groups[*] ? (@.width.double() > 12)';

-- - Designer: the property "Width" of the fields, from 1 to 12
UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(
    CASE WHEN f ->> 'id' = 'width'
      THEN f || '{"label": "Width (1-12)", "min": 1, "max": 12}'::jsonb
      ELSE f END
    ORDER BY i
  )
  FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS x(f, i)
))
WHERE id = 'field'
  AND (model::jsonb -> 'fields') @> '[{"id": "width", "max": 100}]'::jsonb;
