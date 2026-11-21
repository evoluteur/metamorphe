/*
  Metamorphe :: 008_icons_svg.sql

  Model icons are now SVG files (todo.png -> todo.svg ...). This updates the
  models stored in the database (table "evol_model"). Re-runnable.
  Only the icons shipped with Metamorphe are renamed.
*/
SET search_path TO metamorphe;

UPDATE evol_model
SET model = replace_icons.new_model
FROM (
  SELECT m.id, (
    SELECT convert_from(
      convert_to(
        regexp_replace(
          regexp_replace(
            m.model::text,
            '"(wine/win(?:eno|ered|erose|espark|esweet|ewhite)|doc/(?:cog|metadata|model|object|tag_pink|wrench))\.png"',
            '"\1.svg"', 'g'),
          '"(bug|cd|comics|contact|music|resto|star|todo|user|wine-bottle|wine-glass)\.png"',
          '"\1.svg"', 'g'),
        'UTF8'),
      'UTF8')
  )::jsonb AS new_model
  FROM evol_model m
) replace_icons
WHERE evol_model.id = replace_icons.id
  AND evol_model.model IS DISTINCT FROM replace_icons.new_model;

RESET search_path;
