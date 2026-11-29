/*
  Metamorphe :: 033_designer_role.sql

  New role "designer", between editor and admin: can edit the models
  (Designer, templates, imports), not the users. Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'evol_user_role_check') THEN
    ALTER TABLE evol_user DROP CONSTRAINT evol_user_role_check;
  END IF;
END $$;
ALTER TABLE evol_user ADD CONSTRAINT evol_user_role_check
  CHECK (role IN ('viewer', 'editor', 'designer', 'admin'));
