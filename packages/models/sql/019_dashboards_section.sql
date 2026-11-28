/*
  Metamorphe :: 019_dashboards_section.sql

  Dashboards get their own section in the menu (like Admin): the models
  "dashboard" and "dashboard_graph" move to the world "dashboards"
  (pages "Dashboards" and "Graph").
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{world}', '"dashboards"')
WHERE id IN ('dashboard', 'dashboard_graph');

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{title}', '"Graph"')
WHERE id = 'dashboard_graph';
