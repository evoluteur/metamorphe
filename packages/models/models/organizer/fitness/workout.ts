/*
	Metamorphe Model for the Workouts of the gym tracker (world "Fitness"):
	a workout (date, duration, effort) and its sets (collection).
	Table "fit_workout".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../../scripts/types.ts";

export const workout = {
  id: "workout",
  oid: 30,
  active: true,
  position: 81,
  world: "organizer",
  icon: "workout.svg",
  title: "Workouts",
  table: "fit_workout",
  name: "workout",
  namePlural: "workouts",
  titleField: "title",
  fields: [
    {
      id: "title",
      type: FieldType.text,
      label: "Title",
      column: "title",
      required: true,
      maxLength: 100,
      width: 7,
      inMany: true,
      inSearch: true,
    },
    {
      id: "wdate",
      type: FieldType.date,
      label: "Date",
      column: "workout_date",
      required: true,
      width: 5,
      inMany: true,
    },
    {
      id: "duration",
      type: FieldType.integer,
      label: "Duration (min)",
      column: "duration",
      min: 0,
      max: 600,
      width: 5,
      inMany: true,
    },
    {
      id: "effort",
      type: FieldType.integer,
      label: "Effort",
      help: "How hard it felt, from 1 (very easy) to 10 (maximum).",
      column: "effort",
      min: 1,
      max: 10,
      widget: "slider",
      width: 7,
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      maxLength: 2000,
      width: 12,
      height: 3,
      inSearch: true,
    },
  ],
  collections: [
    {
      id: "sets",
      title: "Sets",
      object: "workout_set",
      column: "workout_id",
      icon: "dumbbell.svg",
      orderBy: "id",
      fields: ["exercise", "setnum", "reps", "weight", "minutes", "distance"],
    },
  ],
} satisfies Model;
