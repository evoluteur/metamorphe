/*
	Metamorphe Model for the Exercises of the gym tracker (world "Fitness"):
	the catalog of exercises w/ their category, muscle group and equipment,
	and their history (collection of the sets done in the workouts).
	Table "fit_exercise".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../../scripts/types.ts";

export const exercise = {
  id: "exercise",
  oid: 42,
  parent: "workout",
  active: true,
  position: 83,
  world: "organizer",
  icon: "dumbbell.svg",
  title: "Exercises",
  table: "fit_exercise",
  name: "exercise",
  namePlural: "exercises",
  titleField: "name",
  noStats: true,
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 100,
      inMany: true,
      inSearch: true,
    },
    {
      id: "category",
      type: FieldType.lov,
      label: "Category",
      column: "category_id",
      lovTable: "fit_exercise_category",
      list: [
        { id: 1, text: "Strength" },
        { id: 2, text: "Cardio" },
        { id: 3, text: "Flexibility" },
        { id: 4, text: "Balance" },
      ],
      required: true,
      inMany: true,
    },
    {
      id: "muscle",
      type: FieldType.lov,
      label: "Muscle group",
      column: "muscle_id",
      lovTable: "fit_muscle",
      list: [
        { id: 1, text: "Chest" },
        { id: 2, text: "Back" },
        { id: 3, text: "Shoulders" },
        { id: 4, text: "Arms" },
        { id: 5, text: "Legs" },
        { id: 6, text: "Glutes" },
        { id: 7, text: "Core" },
        { id: 8, text: "Full body" },
      ],
      inMany: true,
    },
    {
      id: "equipment",
      type: FieldType.lov,
      label: "Equipment",
      column: "equipment_id",
      lovTable: "fit_equipment",
      list: [
        { id: 1, text: "Bodyweight" },
        { id: 2, text: "Barbell" },
        { id: 3, text: "Dumbbells" },
        { id: 4, text: "Kettlebell" },
        { id: 5, text: "Machine" },
        { id: 6, text: "Cable" },
        { id: 7, text: "Bands" },
        { id: 8, text: "Treadmill" },
        { id: 9, text: "Bike" },
        { id: 10, text: "Rower" },
      ],
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "How to",
      column: "notes",
      maxLength: 2000,
      height: 4,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Exercise",
      fields: [
        { id: "name", width: 7 },
        { id: "category", width: 5 },
        { id: "muscle", width: 6 },
        { id: "equipment", width: 6 },
        "notes",
      ],
    },
  ],
  // - history: the sets of the exercise in the workouts
  collections: [
    {
      id: "sets",
      title: "History",
      object: "workout_set",
      column: "exercise_id",
      icon: "workout.svg",
      orderBy: "workout_id",
      order: "desc",
      fields: ["workout", "setnum", "reps", "weight", "minutes", "distance"],
    },
  ],
} satisfies Model;
