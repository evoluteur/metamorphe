/*
  Metamorphe :: 034_dashboard_graph_filters.sql

  The filters of the graphs of the dashboards are in the list of the graphs
  ("inMany"): the Dashboard page gets the graphs w/ a list, so the filters
  of each graph were missing (every graph showed all the records).
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{fields}', (
  SELECT jsonb_agg(
    CASE WHEN f ->> 'id' = 'filters'
      THEN f || '{"inMany": true}'::jsonb
      ELSE f END
    ORDER BY i
  )
  FROM jsonb_array_elements(model::jsonb -> 'fields') WITH ORDINALITY AS x(f, i)
))
WHERE id = 'dashboard_graph'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "filters", "inMany": true}]'::jsonb;
