/*
  Owner and visibility of the apps (models): who can see each app.
  private: owner and admins, managed: + designers, public: everyone.
  The apps already there (and the seed) are public; new apps are private.
  Can be run again.
*/

SET search_path TO "morphe";

ALTER TABLE evol_model ADD COLUMN IF NOT EXISTS created_by integer;
ALTER TABLE evol_model ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'public'
  CHECK (visibility IN ('private', 'managed', 'public'));
COMMENT ON COLUMN evol_model.created_by IS 'Owner of the app';
COMMENT ON COLUMN evol_model.visibility IS 'Who can see the app: private, managed or public';
