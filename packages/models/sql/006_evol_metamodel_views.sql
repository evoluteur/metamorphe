/*
  Metamorphe - metamodel views
  The models are stored as JSON documents (table "evol_model"). These views
  show them as tables, for SQL queries and reports:

    evol_world        apps (worlds) and their objects
    evol_object       one row per model
    evol_field        one row per field
    evol_field_group  one row per field group (layout of Browse and Edit)
    evol_collection   one row per collection (nested lists)

  Read-only and always in sync with "evol_model". The Designer models
  ("object" and "field", w/ a dataSource) are left out.
  Run after "003_create_models" and "004_seed_models":
    psql "postgres://evol:love@localhost:5434/metamorphe" -f 006_evol_metamodel_views.sql
*/

SET search_path TO metamorphe;

-- - number from a JSON value, or null if it isn't one (e.g. width: "62")
CREATE OR REPLACE FUNCTION evol_num(v text) RETURNS numeric
  LANGUAGE sql IMMUTABLE AS
$$ SELECT CASE WHEN v ~ '^-?[0-9]+(\.[0-9]+)?$' THEN v::numeric END $$;

-- - boolean from a JSON value (true, "true", 1), false otherwise
CREATE OR REPLACE FUNCTION evol_bool(v text) RETURNS boolean
  LANGUAGE sql IMMUTABLE AS
$$ SELECT coalesce(lower(v) IN ('true', '1', 'yes'), false) $$;

-- #region ----- evol_object ----------------------------------------------

CREATE OR REPLACE VIEW evol_object AS
SELECT
  m.id,
  coalesce(m.model->>'label', m.model->>'title', m.id) AS label,
  m.model->>'name'                            AS name,
  m.model->>'namePlural'                      AS name_plural,
  m.model->>'world'                           AS world,
  m.model->>'icon'                            AS icon,
  evol_bool(m.model->>'active')               AS active,
  evol_num(m.model->>'position')::integer     AS position,
  m.model->>'defaultViewMany'                 AS default_view_many,
  m.model->>'defaultViewOne'                  AS default_view_one,
  evol_bool(m.model->>'noCharts')             AS no_charts,
  evol_bool(m.model->>'noStats')              AS no_stats,
  coalesce(m.model->>'table', m.id)           AS "table",
  coalesce(m.model->>'pKey', 'id')            AS p_key,
  m.model->>'titleField'                      AS title_field,
  m.model->>'help'                            AS help,
  coalesce(jsonb_array_length(m.model->'fields'), 0)      AS nb_fields,
  coalesce(jsonb_array_length(m.model->'groups'), 0)      AS nb_groups,
  coalesce(jsonb_array_length(m.model->'collections'), 0) AS nb_collections,
  m.version,
  m.updated_at
FROM evol_model m
WHERE m.model->>'dataSource' IS NULL;

-- #endregion
-- #region ----- evol_field -----------------------------------------------

CREATE OR REPLACE VIEW evol_field AS
SELECT
  m.id || '.' || (f->>'id')                   AS id,
  m.id                                        AS object_id,
  f->>'id'                                    AS field_id,
  t.position::integer                         AS position,
  f->>'label'                                 AS label,
  f->>'type'                                  AS type,
  CASE WHEN evol_bool(f->>'onlyUI') OR f->>'type' = 'formula' THEN NULL
       ELSE coalesce(f->>'column', f->>'id') END AS "column",
  f->>'labelShort'                            AS label_short,
  evol_bool(f->>'required')                   AS required,
  evol_bool(f->>'readOnly')                   AS read_only,
  evol_bool(f->>'inMany') OR evol_bool(f->>'inList') AS in_many,
  evol_bool(f->>'inSearch')                   AS in_search,
  evol_bool(f->>'unique')                     AS "unique",
  evol_num(f->>'minLength')::integer          AS min_length,
  evol_num(f->>'maxLength')::integer          AS max_length,
  evol_num(f->>'min')                         AS min,
  evol_num(f->>'max')                         AS max,
  f->>'regExp'                                AS reg_exp,
  evol_num(f->>'width')                       AS width,
  evol_num(f->>'height')                      AS height,
  f->>'object'                                AS lov_object,
  f->>'lovTable'                              AS lov_table,
  f->>'lovColumn'                             AS lov_column,
  evol_bool(f->>'lovIcon')                    AS lov_icon,
  f->'list'                                   AS list,
  f->>'help'                                  AS help,
  f                                           AS definition
FROM evol_model m
CROSS JOIN LATERAL jsonb_array_elements(m.model->'fields')
  WITH ORDINALITY AS t(f, position)
WHERE m.model->>'dataSource' IS NULL;

-- #endregion
-- #region ----- evol_world -----------------------------------------------

CREATE OR REPLACE VIEW evol_world AS
SELECT
  o.world                                     AS id,
  count(*)::integer                           AS nb_objects,
  sum(o.nb_fields)::integer                   AS nb_fields,
  string_agg(o.label, ', ' ORDER BY o.position, o.label) AS objects
FROM evol_object o
WHERE o.world IS NOT NULL
GROUP BY o.world;

-- #endregion
-- #region ----- evol_field_group -----------------------------------------

CREATE OR REPLACE VIEW evol_field_group AS
SELECT
  m.id || '.' || t.position                   AS id,
  m.id                                        AS object_id,
  t.position::integer                         AS position,
  g->>'id'                                    AS group_id,
  coalesce(g->>'type', 'panel')               AS type,
  g->>'label'                                 AS label,
  evol_num(g->>'width')                       AS width,
  g->>'header'                                AS header,
  g->>'footer'                                AS footer,
  g->>'help'                                  AS help,
  coalesce(jsonb_array_length(g->'fields'), 0) AS nb_fields,
  g->'fields'                                 AS fields
FROM evol_model m
CROSS JOIN LATERAL jsonb_array_elements(m.model->'groups')
  WITH ORDINALITY AS t(g, position)
WHERE m.model->>'dataSource' IS NULL
  AND jsonb_typeof(m.model->'groups') = 'array';

-- #endregion
-- #region ----- evol_collection ------------------------------------------

CREATE OR REPLACE VIEW evol_collection AS
SELECT
  m.id || '.' || (c->>'id')                   AS id,
  m.id                                        AS object_id,
  c->>'id'                                    AS collection_id,
  t.position::integer                         AS position,
  coalesce(c->>'label', c->>'title')          AS label,
  c->>'object'                                AS linked_object,
  c->>'table'                                 AS "table",
  c->>'column'                                AS "column",
  c->>'orderBy'                               AS order_by,
  c->>'order'                                 AS "order",
  c->>'icon'                                  AS icon,
  c->'fields'                                 AS fields
FROM evol_model m
CROSS JOIN LATERAL jsonb_array_elements(m.model->'collections')
  WITH ORDINALITY AS t(c, position)
WHERE m.model->>'dataSource' IS NULL
  AND jsonb_typeof(m.model->'collections') = 'array';

-- #endregion

RESET search_path;
