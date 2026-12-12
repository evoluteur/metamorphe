/*
	Evolutility Model for Ingredients
	Ingredients are shared by the recipes (many-to-many): the quantity and unit
	of an ingredient in a recipe are in the model "recipe_ingredient".
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.js";

export const ingredient = {
  id: "ingredient",
  oid: 11,
  active: true,
  position: 20,
  world: "cooking",
  icon: "recipe.svg",
  title: "Ingredients",
  table: "cooking_ingredient",
  name: "ingredient",
  namePlural: "ingredients",
  titleField: "name",
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 255,
      inMany: true,
      inSearch: true,
    },
    {
      id: "category",
      type: FieldType.lov,
      label: "Category",
      column: "category_id",
      inMany: true,
      lovTable: "cooking_ingredient_category",
      list: [
        { id: 1, text: "Dairy & eggs" },
        { id: 2, text: "Fruit" },
        { id: 3, text: "Baking" },
        { id: 4, text: "Sugar & sweeteners" },
        { id: 5, text: "Spices & flavors" },
        { id: 6, text: "Nuts & seeds" },
        { id: 7, text: "Alcohol" },
        { id: 8, text: "Bakery" },
      ],
    },
  ],
  layout: [
    {
      id: "p-ingredient",
      type: "panel",
      label: "Ingredient",
      width: 12,
      fields: [
        { id: "name", width: 7 },
        { id: "category", width: 5 },
      ],
    },
  ],
  collections: [
    {
      id: "recipes",
      label: "Recipes",
      icon: "recipe.svg",
      column: "ingredient_id",
      orderBy: "id",
      object: "recipe_ingredient",
      fields: ["recipe", "quantity", "unit", "optional", "notes"],
    },
  ],
} satisfies Model;
