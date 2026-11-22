/*
  Metamorphe :: 015_dashboards.sql

  Dashboards: collections of graphs (charts of the objects). Creates the
  tables "evol_dashboard" (model "dashboard"), "evol_dashboard_graph"
  (model "dashboard_graph") and the list of chart types if they don't exist
  yet. Re-runnable. Run the seed of the models (004_seed_models) too, so the
  models are in the database.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_dashboard (
  id serial PRIMARY KEY,
  name text NOT NULL,
  columns integer,
  position integer,
  description text,
  created_at timestamp without time zone DEFAULT timezone('utc', now()),
  updated_at timestamp without time zone DEFAULT timezone('utc', now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_dashboard IS 'Dashboards';

CREATE TABLE IF NOT EXISTS evol_dashboard_graph (
  id serial PRIMARY KEY,
  title text NOT NULL,
  dashboard_id integer NOT NULL REFERENCES evol_dashboard(id) ON DELETE CASCADE,
  entity text NOT NULL,
  field text NOT NULL,
  chart_type_id integer,
  width integer,
  position integer,
  filters text,
  created_at timestamp without time zone DEFAULT timezone('utc', now()),
  updated_at timestamp without time zone DEFAULT timezone('utc', now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_dashboard_graph IS 'Dashboard graphs';
CREATE INDEX IF NOT EXISTS idx_evol_dashboard_graph_dashboard_id ON evol_dashboard_graph USING btree (dashboard_id);
CREATE INDEX IF NOT EXISTS idx_evol_dashboard_graph_chart_type_id ON evol_dashboard_graph USING btree (chart_type_id);

-- - "updated_at" set on updates (if the function exists)
DO $$
BEGIN
  IF to_regprocedure('updated_at()') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'tr_u_evol_dashboard') THEN
      CREATE TRIGGER tr_u_evol_dashboard BEFORE UPDATE ON evol_dashboard
        FOR EACH ROW EXECUTE PROCEDURE updated_at();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'tr_u_evol_dashboard_graph') THEN
      CREATE TRIGGER tr_u_evol_dashboard_graph BEFORE UPDATE ON evol_dashboard_graph
        FOR EACH ROW EXECUTE PROCEDURE updated_at();
    END IF;
  END IF;
END $$;

-- - chart types
CREATE TABLE IF NOT EXISTS evol_chart_type (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO evol_chart_type(id, name)
SELECT v.id, v.name FROM (VALUES (1, 'Bars'), (2, 'Pie'), (3, 'Table')) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM evol_chart_type c WHERE c.id = v.id);
SELECT setval(pg_get_serial_sequence('evol_chart_type', 'id'), 3);
