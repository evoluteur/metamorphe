/*
  Metamorphe :: 031_handpick_items.sql

  Handpicks are sets of records: many items for one handpick. Table
  "evol_handpick_item" (model "handpick_item": handpick, record id,
  position, notes), and the model "handpick" w/ its collection "Items" (its
  field "record_id" is gone). The record of each existing handpick becomes
  its first item (the column evol_handpick.record_id is kept, not required
  anymore). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_handpick_item (
  id serial PRIMARY KEY,
  handpick_id integer NOT NULL REFERENCES evol_handpick(id) ON DELETE CASCADE,
  record_id integer NOT NULL,
  "position" integer,
  notes text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE evol_handpick_item IS 'Items of the handpicks (records picked by hand)';
CREATE INDEX IF NOT EXISTS idx_evol_handpick_item_handpick ON evol_handpick_item (handpick_id, "position");
DROP TRIGGER IF EXISTS tr_u_evol_handpick_item ON evol_handpick_item;
CREATE TRIGGER tr_u_evol_handpick_item BEFORE UPDATE ON evol_handpick_item FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - the record of each handpick: its first item
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'evol_handpick' AND column_name = 'record_id'
  ) THEN
    ALTER TABLE evol_handpick ALTER COLUMN record_id DROP NOT NULL;
    INSERT INTO evol_handpick_item (handpick_id, record_id, "position", created_by, updated_by, visibility)
    SELECT h.id, h.record_id, 1, h.created_by, h.updated_by, h.visibility
    FROM evol_handpick h
    WHERE h.record_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM evol_handpick_item i WHERE i.handpick_id = h.id);
  END IF;
END $$;

-- - the models
INSERT INTO evol_model(id, model) VALUES ('handpick_item', '{"id":"handpick_item","oid":33,"active":true,"position":15,"world":"social","icon":"handpick.svg","title":"Handpicked items","table":"evol_handpick_item","name":"handpicked item","namePlural":"handpicked items","titleField":"record_id","noStats":true,"fields":[{"id":"handpick","type":"lov","label":"Handpick","column":"handpick_id","object":"handpick","required":true,"width":50,"inMany":true,"lovTable":"evol_handpick","lovColumn":"name"},{"id":"record_id","type":"integer","label":"Record id","help":"Id of the record (of the object of the handpick).","column":"record_id","required":true,"width":30,"inMany":true,"noCharts":true},{"id":"position","type":"integer","label":"#","column":"position","min":1,"width":20,"inMany":true},{"id":"notes","type":"textmultiline","label":"Notes","column":"notes","maxLength":2000,"width":100,"height":3,"inMany":true,"inSearch":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
UPDATE evol_model SET model = '{"id":"handpick","oid":23,"active":true,"position":13,"world":"social","icon":"handpick.svg","title":"Handpicks","table":"evol_handpick","name":"handpick","namePlural":"handpicks","titleField":"name","noStats":true,"groups":[{"type":"panel","label":"Handpick","width":100,"fields":["name","entity","description"]}],"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":200,"width":50,"inMany":true,"inSearch":true},{"id":"entity","type":"text","label":"Object","help":"Id of the object of the records (ex: \"todo\").","column":"entity","required":true,"maxLength":100,"width":50,"inMany":true,"inSearch":true},{"id":"description","type":"textmultiline","label":"Description","column":"description","maxLength":2000,"width":100,"height":4,"inMany":true,"inSearch":true}],"collections":[{"id":"items","title":"Items","object":"handpick_item","column":"handpick_id","icon":"handpick.svg","orderBy":"position","fields":["position","record_id","notes"]}],"pKey":"id"}'::jsonb, version = version + 1,
  updated_at = timezone('utc', now())
WHERE id = 'handpick' AND model -> 'collections' IS NULL;
INSERT INTO evol_model_history(model_id, version, model)
SELECT id, version, model FROM evol_model WHERE id IN ('handpick', 'handpick_item')
ON CONFLICT (model_id, version) DO NOTHING;
