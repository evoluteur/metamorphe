/*
	Evolutility Model for the ingredients of the recipes
	Link between recipes and ingredients (many-to-many) w/ the quantity and
	unit of the ingredient in the recipe.
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.js";

export const recipe_ingredient = {
  id: "recipe_ingredient",
  oid: 14,
  active: true,
  position: 30,
  world: "cooking",
  icon: "recipe.svg",
  title: "Recipe ingredients",
  table: "cooking_recipe_ingredient",
  name: "recipe ingredient",
  namePlural: "recipe ingredients",
  titleField: "ingredient",
  // - second-class object: belongs to its "recipe"
  parent: "recipe",
  noStats: true,
  fields: [
    {
      id: "recipe",
      type: FieldType.lov,
      label: "Recipe",
      column: "recipe_id",
      object: "recipe",
      required: true,
      inMany: true,
      lovTable: "cooking_recipe",
      lovColumn: "title",
    },
    {
      id: "ingredient",
      type: FieldType.lov,
      label: "Ingredient",
      column: "ingredient_id",
      object: "ingredient",
      required: true,
      inMany: true,
      lovTable: "cooking_ingredient",
      lovColumn: "name",
    },
    {
      id: "quantity",
      type: FieldType.decimal,
      label: "Quantity",
      column: "quantity",
      inMany: true,
    },
    {
      id: "unit",
      type: FieldType.lov,
      label: "Unit",
      column: "unit_id",
      inMany: true,
      lovTable: "cooking_unit",
      list: [
        { id: 1, text: "g" },
        { id: 2, text: "kg" },
        { id: 3, text: "ml" },
        { id: 4, text: "cl" },
        { id: 5, text: "l" },
        { id: 6, text: "tsp" },
        { id: 7, text: "tbsp" },
        { id: 8, text: "cup" },
        { id: 9, text: "oz" },
        { id: 10, text: "lb" },
        { id: 11, text: "pinch" },
      ],
    },
    {
      id: "optional",
      type: FieldType.boolean,
      label: "Optional",
      column: "optional",
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      maxLength: 255,
      height: 5,
      inMany: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Recipe ingredient",
      fields: [
        { id: "recipe", width: 6 },
        { id: "ingredient", width: 6 },
        { id: "quantity", width: 3 },
        { id: "unit", width: 3 },
        { id: "optional", width: 3 },
        "notes",
      ],
    },
  ],
} satisfies Model;
