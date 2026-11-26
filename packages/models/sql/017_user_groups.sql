/*
  Metamorphe :: 017_user_groups.sql

  Groups of users (Admin section, admins only): tables "evol_user_group"
  (model "user_group") and "evol_user_group_member" (model
  "user_group_member": users <-> groups, many-to-many), and the 2 models.
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE TABLE IF NOT EXISTS evol_user_group (
  id serial PRIMARY KEY,
  "name" text NOT NULL,
  "description" text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE TABLE IF NOT EXISTS evol_user_group_member (
  id serial PRIMARY KEY,
  "group_id" integer NOT NULL REFERENCES evol_user_group(id) ON DELETE CASCADE,
  "user_id" integer NOT NULL REFERENCES evol_user(id) ON DELETE CASCADE,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
-- - once per user and group
CREATE UNIQUE INDEX IF NOT EXISTS evol_user_group_member_user ON evol_user_group_member (group_id, user_id);
CREATE INDEX IF NOT EXISTS idx_evol_user_group_member_user_id ON evol_user_group_member USING btree ("user_id");

DROP TRIGGER IF EXISTS tr_u_evol_user_group ON evol_user_group;
CREATE TRIGGER tr_u_evol_user_group BEFORE UPDATE ON evol_user_group FOR EACH ROW EXECUTE PROCEDURE updated_at();
DROP TRIGGER IF EXISTS tr_u_evol_user_group_member ON evol_user_group_member;
CREATE TRIGGER tr_u_evol_user_group_member BEFORE UPDATE ON evol_user_group_member FOR EACH ROW EXECUTE PROCEDURE updated_at();

COMMENT ON TABLE evol_user_group IS 'User groups';
COMMENT ON TABLE evol_user_group_member IS 'Group members (users <-> groups)';

-- - the models
INSERT INTO evol_model(id, model) VALUES ('user_group', '{"id":"user_group","oid":21,"world":"admin","active":true,"position":950,"title":"User groups","name":"user group","namePlural":"user groups","icon":"user-group.svg","table":"evol_user_group","titleField":"name","noCharts":true,"noStats":true,"fields":[{"id":"name","type":"text","label":"Name","column":"name","required":true,"maxLength":100,"inMany":true,"inSearch":true,"width":100},{"id":"description","type":"textmultiline","label":"Description","column":"description","maxLength":1000,"inMany":true,"inSearch":true,"width":100,"height":3}],"collections":[{"id":"members","icon":"user.svg","column":"group_id","orderBy":"user_id","object":"user_group_member","fields":["user"],"title":"Members"}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
INSERT INTO evol_model(id, model) VALUES ('user_group_member', '{"id":"user_group_member","oid":22,"world":"admin","active":true,"position":960,"title":"Group members","name":"group member","namePlural":"group members","icon":"user.svg","table":"evol_user_group_member","titleField":"user","noCharts":true,"noStats":true,"fields":[{"id":"group","type":"lov","label":"Group","column":"group_id","object":"user_group","lovTable":"evol_user_group","lovColumn":"name","required":true,"deleteTrigger":true,"inMany":true,"width":50},{"id":"user","type":"lov","label":"User","column":"user_id","lovTable":"evol_user","lovColumn":"email","required":true,"inMany":true,"width":50}],"pKey":"id"}'::jsonb)
  ON CONFLICT (id) DO NOTHING;
