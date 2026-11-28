/*
  Metamorphe :: 026_dream_interpretations.sql

  Dream journal:
  - Interpretations of the dreams (a dream can have many): table
    "spirit_dream_interpretation" (model "dream_interpretation": date,
    title, content in Markdown), collection "Interpretations" in the model
    "dream", and a few demo interpretations.
  - Fear-Love Point of the dreams (0 to 10, w/ a slider): column
    "fear_love_point" and its field in the model "dream" (panel "Dream").
  Run after 022_dream_journal.sql (and 025_field_widget.sql). Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - Fear-Love Point (values for the demo dreams)
ALTER TABLE spirit_dream ADD COLUMN IF NOT EXISTS fear_love_point integer;
COMMENT ON COLUMN spirit_dream.fear_love_point IS 'Fear-Love Point';
UPDATE spirit_dream d SET fear_love_point = v.point
FROM (VALUES
  ('Flying over the ocean', 9), ('The house w/ endless rooms', 7),
  ('Late for the train', 3), ('Teeth falling out', 2), ('Garden at night', 9)
) AS v(title, point)
WHERE d.title = v.title AND d.fear_love_point IS NULL;

-- - interpretations
CREATE TABLE IF NOT EXISTS spirit_dream_interpretation (
  id serial PRIMARY KEY,
  "dream_id" integer NOT NULL REFERENCES spirit_dream(id) ON DELETE CASCADE,
  "interp_date" date NOT NULL,
  "title" text NOT NULL,
  "content" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_spirit_dream_interpretation_dream_id ON spirit_dream_interpretation USING btree ("dream_id");
COMMENT ON TABLE spirit_dream_interpretation IS 'Interpretations of the dreams';
DROP TRIGGER IF EXISTS tr_u_spirit_dream_interpretation ON spirit_dream_interpretation;
CREATE TRIGGER tr_u_spirit_dream_interpretation BEFORE UPDATE ON spirit_dream_interpretation FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - demo interpretations (by the titles of the dreams, if there are none yet)
INSERT INTO spirit_dream_interpretation("dream_id", "interp_date", "title", "content", visibility)
SELECT d.id, v.interp_date, v.title, v.content, 'public' FROM (VALUES
  ('Flying over the ocean', DATE '2026-11-20', 'Freedom', 'Flying and **choosing to go higher**: a wish for freedom, and the feeling of being in control.

- The calm ocean: emotions at peace
- Sunrise: a new start'),
  ('Flying over the ocean', DATE '2026-11-26', 'A new project', 'A week later: it came the night after deciding to start the new project. The dream felt like a *yes*.'),
  ('The house w/ endless rooms', DATE '2026-11-23', 'Rooms not explored yet', 'The house is the self; the **hidden door** opens on parts of me not explored yet. Each room older than the last: memories, family history.'),
  ('Late for the train', DATE '2026-11-25', 'Too much at once', 'The station that keeps changing and the **heavier bag**: deadlines, and carrying too much at once.

What could I put down?')
) AS v(dream_title, interp_date, title, content)
JOIN spirit_dream d ON d.title = v.dream_title
WHERE NOT EXISTS (SELECT 1 FROM spirit_dream_interpretation);

-- - the models: "dream_interpretation", and in "dream" the field
-- - "fear_love_point" (panel "Dream") and the collection "Interpretations"
INSERT INTO evol_model(id, model) VALUES ('dream_interpretation', '{"id":"dream_interpretation","oid":27,"active":true,"position":71,"world":"spirituality","icon":"dream.svg","title":"Interpretations","table":"spirit_dream_interpretation","name":"interpretation","namePlural":"interpretations","titleField":"title","noStats":true,"fields":[{"id":"dream","type":"lov","label":"Dream","column":"dream_id","object":"dream","lovTable":"spirit_dream","lovColumn":"title","required":true,"deleteTrigger":true,"width":62,"inMany":true},{"id":"interpdate","type":"date","label":"Date","column":"interp_date","required":true,"width":38,"inMany":true},{"id":"title","type":"text","label":"Title","column":"title","required":true,"maxLength":200,"width":100,"inMany":true,"inSearch":true},{"id":"content","type":"markdown","label":"Interpretation","column":"content","maxLength":20000,"width":100,"height":10,"inSearch":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;

UPDATE evol_model
SET model = jsonb_set(
  jsonb_set(
    model::jsonb,
    '{fields}',
    (model::jsonb -> 'fields') || jsonb_build_array('{"id":"fear_love_point","type":"integer","min":0,"max":10,"label":"Fear-Love Point","column":"fear_love_point","required":true,"width":38,"inMany":true,"widget":"slider","help":"From fear (0) to love (10)."}'::jsonb)
  ),
  '{groups,0,fields}',
  (model::jsonb -> 'groups' -> 0 -> 'fields') || '["fear_love_point"]'::jsonb
)
WHERE id = 'dream'
  AND NOT (model::jsonb -> 'fields') @> '[{"id": "fear_love_point"}]'::jsonb;

UPDATE evol_model
SET model = jsonb_set(
  model::jsonb,
  '{collections}',
  COALESCE(model::jsonb -> 'collections', '[]'::jsonb) || jsonb_build_array('{"id":"interpretations","title":"Interpretations","object":"dream_interpretation","column":"dream_id","icon":"dream.svg","orderBy":"interp_date","fields":["interpdate","title"]}'::jsonb)
)
WHERE id = 'dream'
  AND NOT COALESCE(model::jsonb -> 'collections', '[]'::jsonb) @> '[{"id": "interpretations"}]'::jsonb;
