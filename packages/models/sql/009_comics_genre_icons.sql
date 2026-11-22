/*
  Metamorphe :: 009_comics_genre_icons.sql

  The genres of the comics (Graphic novels) have icons (field "genre" with
  lovIcon). Adds the column "icon" to the table of genres and fills it.
  Re-runnable. Run the seed of the models too (004_seed_models) so the model
  in the database has the icons.
*/
SET search_path TO metamorphe;

ALTER TABLE comics_genre ADD COLUMN IF NOT EXISTS icon text;

UPDATE comics_genre SET icon = 'comics/genres/adventure.svg' WHERE id = 1;
UPDATE comics_genre SET icon = 'comics/genres/erotic.svg' WHERE id = 3;
UPDATE comics_genre SET icon = 'comics/genres/fairy-tale.svg' WHERE id = 2;
UPDATE comics_genre SET icon = 'comics/genres/fantastic.svg' WHERE id = 4;
UPDATE comics_genre SET icon = 'comics/genres/graphic-novel.svg' WHERE id = 14;
UPDATE comics_genre SET icon = 'comics/genres/heroic-fantasy.svg' WHERE id = 5;
UPDATE comics_genre SET icon = 'comics/genres/historic.svg' WHERE id = 6;
UPDATE comics_genre SET icon = 'comics/genres/humor.svg' WHERE id = 7;
UPDATE comics_genre SET icon = 'comics/genres/one-of-a-kind.svg' WHERE id = 8;
UPDATE comics_genre SET icon = 'comics/genres/science-fiction.svg' WHERE id = 11;
UPDATE comics_genre SET icon = 'comics/genres/super-heros.svg' WHERE id = 12;
UPDATE comics_genre SET icon = 'comics/genres/thriller.svg' WHERE id = 10;
UPDATE comics_genre SET icon = 'comics/genres/western.svg' WHERE id = 13;
UPDATE comics_genre SET icon = 'comics/genres/youth.svg' WHERE id = 9;
