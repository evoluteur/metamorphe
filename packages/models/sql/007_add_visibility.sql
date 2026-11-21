/*
  Metamorphe - add the "visibility" column to the tables of an existing database
  (new databases get it from "001_create_db").

  Who can see a record: private (owner), managed (owner, editors), public
  (everyone). The records that exist are made public, so that nothing
  disappears; new records are private.
  Every table w/ a "created_by" column (the owner) gets the column.
  Can be run again: tables that have the column are skipped.

    psql "postgres://evol:love@localhost:5434/metamorphe" -f 007_add_visibility.sql
*/

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT c.table_name
    FROM information_schema.columns c
    WHERE c.table_schema = 'metamorphe'
      AND c.column_name = 'created_by'
      AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns v
        WHERE v.table_schema = c.table_schema
          AND v.table_name = c.table_name
          AND v.column_name = 'visibility'
      )
  LOOP
    EXECUTE format(
      'ALTER TABLE metamorphe.%I ADD COLUMN visibility text NOT NULL DEFAULT ''public'''
      ' CHECK (visibility IN (''private'', ''managed'', ''public''))',
      t.table_name);
    EXECUTE format(
      'ALTER TABLE metamorphe.%I ALTER COLUMN visibility SET DEFAULT ''private''',
      t.table_name);
    RAISE NOTICE 'visibility added to %', t.table_name;
  END LOOP;
END $$;
