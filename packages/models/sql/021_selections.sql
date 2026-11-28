/*
  Metamorphe :: 021_selections.sql

  Selections: saved filters of the users (like favorites, but for lists):
  name, description, object ("entity") and filters (JSON, as in the url
  of a list). Private by default (owner in "created_by").
  Creates the table "evol_selection" and the model "selection" (if they
  don't exist yet). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe3;

CREATE TABLE IF NOT EXISTS evol_selection (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "description" text,
  entity text NOT NULL,
  filters jsonb,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_selection IS 'Selections (saved filters of the lists)';
-- - the selections of a user for an object
CREATE INDEX IF NOT EXISTS idx_evol_selection_user ON evol_selection (created_by, entity);

DROP TRIGGER IF EXISTS tr_u_evol_selection ON evol_selection;
CREATE TRIGGER tr_u_evol_selection BEFORE UPDATE ON evol_selection FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - the model
INSERT INTO evol_model(id, model) VALUES ('selection', '{"id":"selection","oid":24,"active":true,"position":14,"world":"social","icon":"selection.svg","title":"Selections","table":"evol_selection","name":"selection","namePlural":"selections","titleField":"name","noStats":true,"groups":[{"type":"panel","label":"Selection","width":100,"fields":["name","entity","description","filters"]}],"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":200,"width":62,"inMany":true,"inSearch":true},{"id":"entity","type":"text","label":"Object","help":"Id of the object of the records (ex: \"todo\").","column":"entity","required":true,"maxLength":100,"width":38,"inMany":true,"inSearch":true},{"id":"description","type":"textmultiline","label":"Description","column":"description","maxLength":2000,"width":100,"height":3,"inMany":true,"inSearch":true},{"id":"filters","type":"json","label":"Filters","help":"Filters, search and sort, as in the url of a list (ex: { \"category\": \"in.1,2\", \"search\": \"milk\" }).","column":"filters","width":100,"height":5,"noCharts":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
