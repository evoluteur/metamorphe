/*
  Metamorphe :: 020_handpicks.sql

  Handpicks: records of any object picked by hand, w/ a name and a
  description ("entity": id of the object, "record_id": id of the record).
  Creates the table "evol_handpick" and the model "handpick" (if they
  don't exist yet). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_handpick (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "description" text,
  entity text NOT NULL,
  record_id integer NOT NULL,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_handpick IS 'Handpicks (records of any object picked by hand)';
CREATE INDEX IF NOT EXISTS idx_evol_handpick_record ON evol_handpick (entity, record_id);

DROP TRIGGER IF EXISTS tr_u_evol_handpick ON evol_handpick;
CREATE TRIGGER tr_u_evol_handpick BEFORE UPDATE ON evol_handpick FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - the model
INSERT INTO evol_model(id, model) VALUES ('handpick', '{"id":"handpick","oid":23,"active":true,"position":13,"world":"social","icon":"handpick.svg","title":"Handpicks","table":"evol_handpick","name":"handpick","namePlural":"handpicks","titleField":"name","noStats":true,"groups":[{"type":"panel","label":"Handpick","width":100,"fields":["name","entity","record_id","description"]}],"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":200,"width":50,"inMany":true,"inSearch":true},{"id":"entity","type":"text","label":"Object","help":"Id of the object of the record (ex: \"todo\").","column":"entity","required":true,"maxLength":100,"width":30,"inMany":true,"inSearch":true},{"id":"record_id","type":"integer","label":"Record id","column":"record_id","required":true,"width":20,"inMany":true,"noCharts":true},{"id":"description","type":"textmultiline","label":"Description","column":"description","maxLength":2000,"width":100,"height":4,"inMany":true,"inSearch":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
