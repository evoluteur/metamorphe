/*
	Metamorphe Model for the Sets of the workouts (gym tracker, world
	"Fitness"): an exercise in a workout, w/ its reps and weight (strength),
	or its time and distance (cardio). Table "fit_set".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../../scripts/types.ts";

export const workout_set = {
  id: "workout_set",
  oid: 41,
  parent: "workout",
  active: true,
  position: 82,
  world: "organizer",
  icon: "dumbbell.svg",
  title: "Sets",
  table: "fit_set",
  name: "set",
  namePlural: "sets",
  titleField: "exercise",
  // - second-class object: belongs to its "workout"
  fields: [
    {
      id: "workout",
      type: FieldType.lov,
      label: "Workout",
      column: "workout_id",
      object: "workout",
      lovTable: "fit_workout",
      lovColumn: "title",
      required: true,
      deleteTrigger: true,
      inMany: true,
    },
    {
      id: "exercise",
      type: FieldType.lov,
      label: "Exercise",
      column: "exercise_id",
      object: "exercise",
      lovTable: "fit_exercise",
      lovColumn: "name",
      required: true,
      inMany: true,
    },
    {
      id: "setnum",
      type: FieldType.integer,
      label: "Set #",
      column: "set_num",
      min: 1,
      inMany: true,
    },
    {
      id: "reps",
      type: FieldType.integer,
      label: "Reps",
      column: "reps",
      min: 0,
      inMany: true,
    },
    {
      id: "weight",
      type: FieldType.decimal,
      label: "Weight (kg)",
      column: "weight",
      min: 0,
      inMany: true,
    },
    {
      id: "minutes",
      type: FieldType.decimal,
      label: "Time (min)",
      column: "minutes",
      min: 0,
      inMany: true,
    },
    {
      id: "distance",
      type: FieldType.decimal,
      label: "Distance (km)",
      column: "distance",
      min: 0,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.text,
      label: "Notes",
      column: "notes",
      maxLength: 500,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Set",
      fields: [
        { id: "workout", width: 6 },
        { id: "exercise", width: 6 },
        { id: "setnum", width: 3 },
        { id: "reps", width: 3 },
        { id: "weight", width: 2 },
        { id: "minutes", width: 2 },
        { id: "distance", width: 2 },
        "notes",
      ],
    },
  ],
} satisfies Model;
