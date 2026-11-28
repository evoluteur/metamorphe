/*
  Metamorphe :: 028_fitness.sql

  Gym tracker in the world "Fitness":
  - "fit_exercise" (model "exercise"): the exercises, w/ their category,
    muscle group and equipment (lists "fit_exercise_category",
    "fit_muscle", "fit_equipment"), and their history (collection)
  - "fit_workout" (model "workout"): the workouts (date, duration, effort
    w/ a slider) and their sets (collection)
  - "fit_set" (model "workout_set"): the sets (reps and weight, or time
    and distance)
  Demo data (if there is none yet) and the 3 models. Run after
  025_field_widget.sql. Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - lists of values
CREATE TABLE IF NOT EXISTS fit_exercise_category (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO fit_exercise_category(id, name)
SELECT v.id, v.name FROM (VALUES (1, 'Strength'), (2, 'Cardio'), (3, 'Flexibility'), (4, 'Balance')) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM fit_exercise_category x WHERE x.id = v.id);
SELECT setval(pg_get_serial_sequence('fit_exercise_category', 'id'), 4);

CREATE TABLE IF NOT EXISTS fit_muscle (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO fit_muscle(id, name)
SELECT v.id, v.name FROM (VALUES (1, 'Chest'), (2, 'Back'), (3, 'Shoulders'), (4, 'Arms'), (5, 'Legs'), (6, 'Glutes'), (7, 'Core'), (8, 'Full body')) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM fit_muscle x WHERE x.id = v.id);
SELECT setval(pg_get_serial_sequence('fit_muscle', 'id'), 8);

CREATE TABLE IF NOT EXISTS fit_equipment (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO fit_equipment(id, name)
SELECT v.id, v.name FROM (VALUES (1, 'Bodyweight'), (2, 'Barbell'), (3, 'Dumbbells'), (4, 'Kettlebell'), (5, 'Machine'), (6, 'Cable'), (7, 'Bands'), (8, 'Treadmill'), (9, 'Bike'), (10, 'Rower')) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM fit_equipment x WHERE x.id = v.id);
SELECT setval(pg_get_serial_sequence('fit_equipment', 'id'), 10);

-- - exercises
CREATE TABLE IF NOT EXISTS fit_exercise (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "category_id" integer NOT NULL REFERENCES fit_exercise_category(id),
  "muscle_id" integer REFERENCES fit_muscle(id),
  "equipment_id" integer REFERENCES fit_equipment(id),
  "notes" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_fit_exercise_category_id ON fit_exercise USING btree ("category_id");
COMMENT ON TABLE fit_exercise IS 'Exercises';
DROP TRIGGER IF EXISTS tr_u_fit_exercise ON fit_exercise;
CREATE TRIGGER tr_u_fit_exercise BEFORE UPDATE ON fit_exercise FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - workouts
CREATE TABLE IF NOT EXISTS fit_workout (
  id serial PRIMARY KEY,
  "title" text NOT NULL,
  "workout_date" date NOT NULL,
  "duration" integer,
  "effort" integer,
  "notes" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
COMMENT ON TABLE fit_workout IS 'Workouts';
DROP TRIGGER IF EXISTS tr_u_fit_workout ON fit_workout;
CREATE TRIGGER tr_u_fit_workout BEFORE UPDATE ON fit_workout FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - sets (deleted w/ their workout)
CREATE TABLE IF NOT EXISTS fit_set (
  id serial PRIMARY KEY,
  "workout_id" integer NOT NULL REFERENCES fit_workout(id) ON DELETE CASCADE,
  "exercise_id" integer NOT NULL REFERENCES fit_exercise(id),
  "set_num" integer,
  "reps" integer,
  "weight" double precision,
  "minutes" double precision,
  "distance" double precision,
  "notes" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_fit_set_workout_id ON fit_set USING btree ("workout_id");
CREATE INDEX IF NOT EXISTS idx_fit_set_exercise_id ON fit_set USING btree ("exercise_id");
COMMENT ON TABLE fit_set IS 'Sets of the workouts';
DROP TRIGGER IF EXISTS tr_u_fit_set ON fit_set;
CREATE TRIGGER tr_u_fit_set BEFORE UPDATE ON fit_set FOR EACH ROW EXECUTE PROCEDURE updated_at();

-- - demo data (only if there is none yet), public
INSERT INTO fit_exercise("name", "category_id", "muscle_id", "equipment_id", "notes", visibility)
SELECT v.*, 'public' FROM (VALUES
  ('Bench press', 1, 1, 2, 'Lower the bar to the chest, press up. Feet flat, shoulder blades back.'),
  ('Squat', 1, 5, 2, 'Bar on the upper back, hips back and down, knees over the toes.'),
  ('Deadlift', 1, 2, 2, 'Flat back, push the floor away, hips and shoulders rise together.'),
  ('Overhead press', 1, 3, 2, 'Press the bar from the shoulders to overhead, core tight.'),
  ('Pull-up', 1, 2, 1, 'From a dead hang, pull the chin over the bar.'),
  ('Dumbbell curl', 1, 4, 3, 'Elbows close to the body, no swinging.'),
  ('Plank', 1, 7, 1, 'Straight line from head to heels, hold.'),
  ('Lunges', 1, 5, 3, 'Step forward, both knees at 90°, push back.'),
  ('Kettlebell swing', 1, 6, 4, 'Hinge at the hips, snap them forward to swing the bell to chest height.'),
  ('Running', 2, 8, 8, NULL),
  ('Rowing', 2, 8, 10, NULL),
  ('Cycling', 2, 5, 9, NULL),
  ('Yoga flow', 3, 8, 1, 'Sun salutations, hip openers and twists.'),
  ('Single-leg stand', 4, 5, 1, 'Stand on one leg, eyes closed for more challenge.')
) AS v(name, category_id, muscle_id, equipment_id, notes)
WHERE NOT EXISTS (SELECT 1 FROM fit_exercise);

INSERT INTO fit_workout("title", "workout_date", "duration", "effort", "notes", visibility)
SELECT v.*, 'public' FROM (VALUES
  ('Push day', DATE '2026-11-16', 60, 7, 'Bench felt strong.'),
  ('Morning run', DATE '2026-11-17', 32, 6, NULL),
  ('Leg day', DATE '2026-11-19', 70, 8, 'New squat best: 95 kg.'),
  ('Pull day', DATE '2026-11-21', 55, 7, NULL),
  ('Yoga & core', DATE '2026-11-23', 45, 4, 'Recovery.'),
  ('Full body', DATE '2026-11-25', 65, 8, NULL)
) AS v(title, workout_date, duration, effort, notes)
WHERE NOT EXISTS (SELECT 1 FROM fit_workout);

-- - sets: by the titles and dates of the workouts, and the names of the exercises
INSERT INTO fit_set("workout_id", "exercise_id", "set_num", "reps", "weight", "minutes", "distance", visibility)
SELECT w.id, e.id, v.set_num, v.reps, v.weight, v.minutes, v.distance, 'public' FROM (VALUES
  ('Push day', DATE '2026-11-16', 'Bench press', 1, 10, 60, NULL, NULL),
  ('Push day', DATE '2026-11-16', 'Bench press', 2, 8, 65, NULL, NULL),
  ('Push day', DATE '2026-11-16', 'Bench press', 3, 6, 70, NULL, NULL),
  ('Push day', DATE '2026-11-16', 'Overhead press', 1, 8, 40, NULL, NULL),
  ('Push day', DATE '2026-11-16', 'Overhead press', 2, 8, 40, NULL, NULL),
  ('Morning run', DATE '2026-11-17', 'Running', 1, NULL, NULL, 30, 5.2),
  ('Leg day', DATE '2026-11-19', 'Squat', 1, 8, 80, NULL, NULL),
  ('Leg day', DATE '2026-11-19', 'Squat', 2, 6, 90, NULL, NULL),
  ('Leg day', DATE '2026-11-19', 'Squat', 3, 5, 95, NULL, NULL),
  ('Leg day', DATE '2026-11-19', 'Lunges', 1, 12, 16, NULL, NULL),
  ('Leg day', DATE '2026-11-19', 'Lunges', 2, 12, 16, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Deadlift', 1, 5, 100, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Deadlift', 2, 5, 110, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Pull-up', 1, 8, NULL, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Pull-up', 2, 7, NULL, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Pull-up', 3, 6, NULL, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Dumbbell curl', 1, 12, 12, NULL, NULL),
  ('Pull day', DATE '2026-11-21', 'Dumbbell curl', 2, 10, 14, NULL, NULL),
  ('Yoga & core', DATE '2026-11-23', 'Yoga flow', 1, NULL, NULL, 30, NULL),
  ('Yoga & core', DATE '2026-11-23', 'Plank', 1, NULL, NULL, 1.5, NULL),
  ('Yoga & core', DATE '2026-11-23', 'Plank', 2, NULL, NULL, 1.5, NULL),
  ('Yoga & core', DATE '2026-11-23', 'Single-leg stand', 1, NULL, NULL, 2, NULL),
  ('Full body', DATE '2026-11-25', 'Squat', 1, 8, 80, NULL, NULL),
  ('Full body', DATE '2026-11-25', 'Bench press', 1, 8, 65, NULL, NULL),
  ('Full body', DATE '2026-11-25', 'Deadlift', 1, 5, 100, NULL, NULL),
  ('Full body', DATE '2026-11-25', 'Kettlebell swing', 1, 20, 16, NULL, NULL),
  ('Full body', DATE '2026-11-25', 'Rowing', 1, NULL, NULL, 10, 2)
) AS v(workout_title, workout_date, exercise_name, set_num, reps, weight, minutes, distance)
JOIN fit_workout w ON w.title = v.workout_title AND w.workout_date = v.workout_date
JOIN fit_exercise e ON e.name = v.exercise_name
WHERE NOT EXISTS (SELECT 1 FROM fit_set);

-- - the models
INSERT INTO evol_model(id, model) VALUES ('exercise', '{"id":"exercise","oid":29,"active":true,"position":80,"world":"fitness","icon":"dumbbell.svg","title":"Exercises","table":"fit_exercise","name":"exercise","namePlural":"exercises","titleField":"name","noStats":true,"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":100,"width":62,"inMany":true,"inSearch":true},{"id":"category","type":"lov","label":"Category","column":"category_id","lovTable":"fit_exercise_category","list":[{"id":1,"text":"Strength"},{"id":2,"text":"Cardio"},{"id":3,"text":"Flexibility"},{"id":4,"text":"Balance"}],"required":true,"width":38,"inMany":true},{"id":"muscle","type":"lov","label":"Muscle group","column":"muscle_id","lovTable":"fit_muscle","list":[{"id":1,"text":"Chest"},{"id":2,"text":"Back"},{"id":3,"text":"Shoulders"},{"id":4,"text":"Arms"},{"id":5,"text":"Legs"},{"id":6,"text":"Glutes"},{"id":7,"text":"Core"},{"id":8,"text":"Full body"}],"width":50,"inMany":true},{"id":"equipment","type":"lov","label":"Equipment","column":"equipment_id","lovTable":"fit_equipment","list":[{"id":1,"text":"Bodyweight"},{"id":2,"text":"Barbell"},{"id":3,"text":"Dumbbells"},{"id":4,"text":"Kettlebell"},{"id":5,"text":"Machine"},{"id":6,"text":"Cable"},{"id":7,"text":"Bands"},{"id":8,"text":"Treadmill"},{"id":9,"text":"Bike"},{"id":10,"text":"Rower"}],"width":50,"inMany":true},{"id":"notes","type":"textmultiline","label":"How to","column":"notes","maxLength":2000,"width":100,"height":4,"inSearch":true}],"collections":[{"id":"sets","title":"History","object":"workout_set","column":"exercise_id","icon":"workout.svg","orderBy":"workout_id","order":"desc","fields":["workout","setnum","reps","weight","minutes","distance"]}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
INSERT INTO evol_model(id, model) VALUES ('workout', '{"id":"workout","oid":30,"active":true,"position":81,"world":"fitness","icon":"workout.svg","title":"Workouts","table":"fit_workout","name":"workout","namePlural":"workouts","titleField":"title","fields":[{"id":"title","type":"text","label":"Title","column":"title","required":true,"maxLength":100,"width":62,"inMany":true,"inSearch":true},{"id":"wdate","type":"date","label":"Date","column":"workout_date","required":true,"width":38,"inMany":true},{"id":"duration","type":"integer","label":"Duration (min)","column":"duration","min":0,"max":600,"width":38,"inMany":true},{"id":"effort","type":"integer","label":"Effort","help":"How hard it felt, from 1 (very easy) to 10 (maximum).","column":"effort","min":1,"max":10,"widget":"slider","width":62,"inMany":true},{"id":"notes","type":"textmultiline","label":"Notes","column":"notes","maxLength":2000,"width":100,"height":3,"inSearch":true}],"collections":[{"id":"sets","title":"Sets","object":"workout_set","column":"workout_id","icon":"dumbbell.svg","orderBy":"id","fields":["exercise","setnum","reps","weight","minutes","distance"]}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
INSERT INTO evol_model(id, model) VALUES ('workout_set', '{"id":"workout_set","oid":31,"active":true,"position":82,"world":"fitness","icon":"dumbbell.svg","title":"Sets","table":"fit_set","name":"set","namePlural":"sets","titleField":"exercise","fields":[{"id":"workout","type":"lov","label":"Workout","column":"workout_id","object":"workout","lovTable":"fit_workout","lovColumn":"title","required":true,"deleteTrigger":true,"width":50,"inMany":true},{"id":"exercise","type":"lov","label":"Exercise","column":"exercise_id","object":"exercise","lovTable":"fit_exercise","lovColumn":"name","required":true,"width":50,"inMany":true},{"id":"setnum","type":"integer","label":"Set #","column":"set_num","min":1,"width":20,"inMany":true},{"id":"reps","type":"integer","label":"Reps","column":"reps","min":0,"width":20,"inMany":true},{"id":"weight","type":"decimal","label":"Weight (kg)","column":"weight","min":0,"width":20,"inMany":true},{"id":"minutes","type":"decimal","label":"Time (min)","column":"minutes","min":0,"width":20,"inMany":true},{"id":"distance","type":"decimal","label":"Distance (km)","column":"distance","min":0,"width":20,"inMany":true},{"id":"notes","type":"text","label":"Notes","column":"notes","maxLength":500,"width":100}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
