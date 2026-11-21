/*
	Evolutility Model for Recipe Ingredients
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
      width: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "recipe",
      type: FieldType.lov,
      label: "Recipe",
      column: "recipe_id",
      object: "recipe",
      width: 100,
      inMany: true,
      lovTable: "cooking_recipe",
      lovColumn: "title",
    },
    {
      id: "quantity",
      type: FieldType.decimal,
      label: "Quantity",
      column: "quantity",
      width: 38,
      inMany: true,
    },
    {
      id: "unit",
      type: FieldType.lov,
      label: "Unit",
      column: "unit_id",
      width: 62,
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
      width: 38,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.text,
      label: "Notes",
      column: "notes",
      maxLength: 255,
      width: 62,
      inMany: true,
    },
  ],
} satisfies Model;
