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
  parent: "workout",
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
      width: 6,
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
      width: 6,
      inMany: true,
    },
    {
      id: "setnum",
      type: FieldType.integer,
      label: "Set #",
      column: "set_num",
      min: 1,
      width: 3,
      inMany: true,
    },
    {
      id: "reps",
      type: FieldType.integer,
      label: "Reps",
      column: "reps",
      min: 0,
      width: 3,
      inMany: true,
    },
    {
      id: "weight",
      type: FieldType.decimal,
      label: "Weight (kg)",
      column: "weight",
      min: 0,
      width: 2,
      inMany: true,
    },
    {
      id: "minutes",
      type: FieldType.decimal,
      label: "Time (min)",
      column: "minutes",
      min: 0,
      width: 2,
      inMany: true,
    },
    {
      id: "distance",
      type: FieldType.decimal,
      label: "Distance (km)",
      column: "distance",
      min: 0,
      width: 2,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.text,
      label: "Notes",
      column: "notes",
      maxLength: 500,
      width: 12,
    },
  ],
} satisfies Model;
