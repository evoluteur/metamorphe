/*
  Metamorphe :: 022_dream_journal.sql

  New world "Spirituality" w/ a Dream journal: table "spirit_dream" (model
  "dream") and its lists of values "spirit_dream_mood" and
  "spirit_dream_vividness", a few demo dreams, and the model.
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe3;

-- - lists of values
CREATE TABLE IF NOT EXISTS spirit_dream_mood (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO spirit_dream_mood(id, name)
SELECT v.id, v.name FROM (VALUES
  (1, 'Joyful'), (2, 'Peaceful'), (3, 'Curious'), (4, 'Confused'),
  (5, 'Anxious'), (6, 'Fearful'), (7, 'Sad')
) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM spirit_dream_mood m WHERE m.id = v.id);
SELECT setval(pg_get_serial_sequence('spirit_dream_mood', 'id'), 7);

CREATE TABLE IF NOT EXISTS spirit_dream_vividness (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO spirit_dream_vividness(id, name)
SELECT v.id, v.name FROM (VALUES
  (1, '1 - Faint'), (2, '2 - Hazy'), (3, '3 - Clear'), (4, '4 - Vivid'),
  (5, '5 - Very vivid')
) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM spirit_dream_vividness d WHERE d.id = v.id);
SELECT setval(pg_get_serial_sequence('spirit_dream_vividness', 'id'), 5);

-- - the dreams
CREATE TABLE IF NOT EXISTS spirit_dream (
  id serial PRIMARY KEY,
  "title" text NOT NULL,
  "dream_date" date NOT NULL,
  "mood_id" integer REFERENCES spirit_dream_mood(id),
  "vividness_id" integer REFERENCES spirit_dream_vividness(id),
  "lucid" boolean,
  "recurring" boolean,
  "story" text,
  "symbols" text[],
  "people" text,
  "places" text,
  "interpretation" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_spirit_dream_mood_id ON spirit_dream USING btree ("mood_id");
CREATE INDEX IF NOT EXISTS idx_spirit_dream_vividness_id ON spirit_dream USING btree ("vividness_id");
COMMENT ON TABLE spirit_dream IS 'Dream journal';

DROP TRIGGER IF EXISTS tr_u_spirit_dream ON spirit_dream;
CREATE TRIGGER tr_u_spirit_dream BEFORE UPDATE ON spirit_dream FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - demo dreams (only if there are none yet), public
INSERT INTO spirit_dream("title", "dream_date", "mood_id", "vividness_id", "lucid", "recurring", "story", "symbols", "people", "places", "interpretation", visibility)
SELECT v.* , 'public' FROM (VALUES
  ('Flying over the ocean', DATE '2026-11-20', 1, 5, true, false,
   'I was flying low over a calm turquoise ocean at sunrise. I realized I was dreaming and decided to go higher, up to the clouds.',
   ARRAY['flying', 'ocean', 'sunrise'], NULL, 'The ocean',
   'Freedom and a new start; feeling in control of a situation.'),
  ('The house w/ endless rooms', DATE '2026-11-22', 3, 4, false, true,
   'I found a door in my house I had never seen. Behind it, room after room, each one older than the last.',
   ARRAY['house', 'door', 'rooms'], NULL, 'My house',
   'Parts of myself not explored yet; curiosity about new possibilities.'),
  ('Late for the train', DATE '2026-11-25', 5, 3, false, false,
   'I was running to catch a train but the station kept changing. My bag was getting heavier.',
   ARRAY['train', 'station', 'bag'], 'A friend from school', 'A train station',
   'Worries about deadlines; carrying too much at once.')
) AS v(title, dream_date, mood_id, vividness_id, lucid, recurring, story, symbols, people, places, interpretation)
WHERE NOT EXISTS (SELECT 1 FROM spirit_dream);

-- - the model
INSERT INTO evol_model(id, model) VALUES ('dream', '{"id":"dream","oid":25,"active":true,"position":70,"world":"spirituality","icon":"dream.svg","title":"Dream journal","table":"spirit_dream","name":"dream","namePlural":"dreams","titleField":"title","defaultViewMany":"cards","groups":[{"type":"panel","label":"Dream","width":100,"fields":["title","dreamdate","mood","vividness","lucid","recurring"]},{"type":"tab","label":"Story"},{"type":"panel","label":"Story","width":100,"fields":["story","symbols","people","places"]},{"type":"tab","label":"Meaning"},{"type":"panel","label":"Interpretation","width":100,"fields":["interpretation"]}],"fields":[{"id":"title","type":"text","label":"Title","column":"title","required":true,"maxLength":200,"width":62,"inMany":true,"inSearch":true},{"id":"dreamdate","type":"date","label":"Date","column":"dream_date","required":true,"width":38,"inMany":true},{"id":"mood","type":"lov","label":"Mood","column":"mood_id","lovTable":"spirit_dream_mood","list":[{"id":1,"text":"Joyful"},{"id":2,"text":"Peaceful"},{"id":3,"text":"Curious"},{"id":4,"text":"Confused"},{"id":5,"text":"Anxious"},{"id":6,"text":"Fearful"},{"id":7,"text":"Sad"}],"width":31,"inMany":true},{"id":"vividness","type":"lov","label":"Vividness","column":"vividness_id","lovTable":"spirit_dream_vividness","list":[{"id":1,"text":"1 - Faint"},{"id":2,"text":"2 - Hazy"},{"id":3,"text":"3 - Clear"},{"id":4,"text":"4 - Vivid"},{"id":5,"text":"5 - Very vivid"}],"width":31,"inMany":true},{"id":"lucid","type":"boolean","label":"Lucid","help":"Aware of dreaming during the dream.","column":"lucid","width":19,"inMany":true},{"id":"recurring","type":"boolean","label":"Recurring","column":"recurring","width":19},{"id":"story","type":"textmultiline","label":"Dream","help":"What happened, as remembered on waking up.","column":"story","maxLength":10000,"width":100,"height":8,"inSearch":true},{"id":"symbols","type":"text","label":"Symbols","help":"Things or themes of the dream (ex: water, flying, a house).","column":"symbols","isArray":true,"width":100,"inSearch":true},{"id":"people","type":"text","label":"People","column":"people","maxLength":500,"width":50,"inSearch":true},{"id":"places","type":"text","label":"Places","column":"places","maxLength":500,"width":50,"inSearch":true},{"id":"interpretation","type":"textmultiline","label":"Interpretation","help":"What the dream may mean, feelings and insights.","column":"interpretation","maxLength":10000,"width":100,"height":6,"inSearch":true}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
