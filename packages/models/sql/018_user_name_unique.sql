/*
  Metamorphe :: 018_user_name_unique.sql

  Names of users are unique (case ignored): users can log in w/ their email
  or their name. Fails if 2 users already have the same name (rename one).
  Re-runnable.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

CREATE UNIQUE INDEX IF NOT EXISTS evol_user_name ON evol_user (lower("name"));
