/*
  Metamorphe :: 040_wine_positions.sql

  Wine cellar and Wine tastings next to each other in the menus (app
  "Collections"): after the movies (50 to 53). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = jsonb_set(model::jsonb, '{position}', to_jsonb(
  CASE id WHEN 'winecellar' THEN 60 ELSE 61 END))
WHERE id IN ('winecellar', 'winetasting');
