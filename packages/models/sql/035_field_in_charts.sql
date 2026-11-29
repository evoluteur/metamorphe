/*
  Metamorphe :: 035_field_in_charts.sql

  Text fields in charts: the field property "inCharts" (grouped by their
  values, the most frequent ones and the rest as "Other").
  - in the Designer model "field" (a checkbox "In charts", after "In search")
  - on the contacts: city, state, country
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - Designer: field "inCharts" of the model "field"
UPDATE evol_model
SET model = jsonb_set(
  jsonb_set(model::jsonb, '{fields}', (
    SELECT jsonb_agg(x.f ORDER BY x.i, x.j)
    FROM (
      SELECT f, i, 0 AS j
      FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS a(f, i)
      UNION ALL
      SELECT '{"id": "inCharts", "label": "In charts", "type": "boolean", "width": 6, "help": "Text fields: grouped by their values in charts (ex: a state, not a title)."}'::jsonb, i, 1
      FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS a(f, i)
      WHERE f ->> 'id' = 'inSearch'
    ) AS x
  )),
  '{groups}', (
    SELECT jsonb_agg(
      CASE WHEN g -> 'fields' ? 'inSearch'
        THEN jsonb_set(g, '{fields}', (
          SELECT jsonb_agg(y.v ORDER BY y.k, y.l)
          FROM (
            SELECT v, k, 0 AS l FROM jsonb_array_elements(g -> 'fields') WITH ORDINALITY AS b(v, k)
            UNION ALL
            SELECT '"inCharts"'::jsonb, k, 1 FROM jsonb_array_elements(g -> 'fields') WITH ORDINALITY AS b(v, k)
            WHERE v #>> '{}' = 'inSearch'
          ) AS y
        ))
        ELSE g END
      ORDER BY gi)
    FROM jsonb_array_elements(model::jsonb -> 'groups') WITH ORDINALITY AS c(g, gi)
  ))
WHERE id = 'field'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "inCharts"}]'::jsonb;

-- - contacts: city, state, country in charts
UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(
    CASE WHEN f ->> 'id' IN ('city', 'state', 'country')
      THEN f || '{"inCharts": true}'::jsonb
      ELSE f END
    ORDER BY i
  )
  FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS x(f, i)
))
WHERE id = 'contact';
