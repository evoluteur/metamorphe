/*
  Metamorphe :: 011_recipe_ingredient_many_to_many.sql

  Recipes and ingredients are many-to-many: ingredients are shared by the
  recipes (table "cooking_ingredient": name and category) and the table
  "cooking_recipe_ingredient" links them w/ the quantity and unit.

  Moves the ingredients of the recipes (one row per recipe and ingredient in
  "cooking_ingredient") to the new structure: the rows w/ the same name become
  one ingredient and every recipe gets a link to it. Re-runnable (does
  nothing once the columns "recipe_id", "quantity"... are gone).
  Run the seed of the models (004_seed_models) too, so the models in the
  database (ingredient, recipe_ingredient, recipe) are the new ones.

  Change the schema below if yours is not "metamorphe".
*/
SET search_path TO metamorphe;

-- - categories of ingredients
CREATE TABLE IF NOT EXISTS cooking_ingredient_category (
  id serial PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO cooking_ingredient_category(id, name)
SELECT v.id, v.name FROM (VALUES
  (1, 'Dairy & eggs'), (2, 'Fruit'), (3, 'Baking'), (4, 'Sugar & sweeteners'),
  (5, 'Spices & flavors'), (6, 'Nuts & seeds'), (7, 'Alcohol'), (8, 'Bakery')
) AS v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM cooking_ingredient_category c WHERE c.id = v.id);
SELECT setval(pg_get_serial_sequence('cooking_ingredient_category', 'id'), 8);

ALTER TABLE cooking_ingredient ADD COLUMN IF NOT EXISTS category_id integer;
CREATE INDEX IF NOT EXISTS idx_cooking_ingredient_category_id ON cooking_ingredient USING btree (category_id);

-- - links between recipes and ingredients
CREATE TABLE IF NOT EXISTS cooking_recipe_ingredient (
  id serial PRIMARY KEY,
  recipe_id integer NOT NULL,
  ingredient_id integer NOT NULL,
  quantity double precision,
  unit_id integer,
  optional boolean,
  notes text,
  created_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  updated_at timestamp without time zone DEFAULT timezone('utc'::text, now()),
  created_by integer,
  updated_by integer,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'managed', 'public'))
);
CREATE INDEX IF NOT EXISTS idx_cooking_recipe_ingredient_recipe_id ON cooking_recipe_ingredient USING btree (recipe_id);
CREATE INDEX IF NOT EXISTS idx_cooking_recipe_ingredient_ingredient_id ON cooking_recipe_ingredient USING btree (ingredient_id);
CREATE INDEX IF NOT EXISTS idx_cooking_recipe_ingredient_unit_id ON cooking_recipe_ingredient USING btree (unit_id);
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'tr_u_cooking_recipe_ingredient')
     AND to_regprocedure('updated_at()') IS NOT NULL THEN
    CREATE TRIGGER tr_u_cooking_recipe_ingredient BEFORE UPDATE ON cooking_recipe_ingredient
      FOR EACH ROW EXECUTE PROCEDURE updated_at();
  END IF;
END $$;

-- - move the data (only while the old columns are there)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'cooking_ingredient' AND column_name = 'recipe_id'
  ) THEN
    -- - one link per row (to the first ingredient w/ the same name)
    INSERT INTO cooking_recipe_ingredient(recipe_id, ingredient_id, quantity, unit_id, optional, notes, created_at, created_by, visibility)
    SELECT o.recipe_id, k.keep_id, o.quantity, o.unit_id, o.optional, o.notes, o.created_at, o.created_by, o.visibility
    FROM cooking_ingredient o
    JOIN (SELECT lower(name) AS n, min(id) AS keep_id FROM cooking_ingredient GROUP BY lower(name)) k
      ON lower(o.name) = k.n
    WHERE o.recipe_id IS NOT NULL
    ORDER BY o.id;
    -- - one ingredient per name
    DELETE FROM cooking_ingredient
    WHERE id NOT IN (SELECT min(id) FROM cooking_ingredient GROUP BY lower(name));
    ALTER TABLE cooking_ingredient
      DROP COLUMN recipe_id, DROP COLUMN quantity, DROP COLUMN unit_id,
      DROP COLUMN optional, DROP COLUMN notes;
  END IF;
END $$;

-- - categories of the ingredients of the demo recipes
UPDATE cooking_ingredient SET category_id = CASE lower(name)
  WHEN 'heavy whipping cream' THEN 1 WHEN 'egg yolks' THEN 1 WHEN 'egg yolk' THEN 1
  WHEN 'eggs' THEN 1 WHEN 'milk' THEN 1 WHEN 'butter' THEN 1
  WHEN 'raspberries' THEN 2 WHEN 'pears' THEN 2 WHEN 'lemon zest' THEN 2
  WHEN 'flour' THEN 3 WHEN 'baking powder' THEN 3
  WHEN 'white granulated sugar' THEN 4 WHEN 'brown sugar' THEN 4 WHEN 'sugar' THEN 4
  WHEN 'salt' THEN 5 WHEN 'vanilla extract' THEN 5 WHEN 'cinnamon' THEN 5
  WHEN 'pine nuts or sliced almonds' THEN 6
  WHEN 'rum or liqueur' THEN 7
  WHEN 'pie crust' THEN 8
END
WHERE category_id IS NULL;
