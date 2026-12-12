/*
	Metamorphe Model for the Workouts of the gym tracker (world "Fitness"):
	a workout (date, duration, effort) and its sets (collection).
	Table "fit_workout".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../../scripts/types.ts";

export const workout = {
  id: "workout",
  oid: 40,
  active: true,
  position: 80,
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
      inMany: true,
      inSearch: true,
    },
    {
      id: "wdate",
      type: FieldType.date,
      label: "Date",
      column: "workout_date",
      required: true,
      inMany: true,
    },
    {
      id: "duration",
      type: FieldType.integer,
      label: "Duration (min)",
      column: "duration",
      min: 0,
      max: 600,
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
      inMany: true,
    },
    {
      id: "notes",
      type: FieldType.textmultiline,
      label: "Notes",
      column: "notes",
      maxLength: 2000,
      height: 3,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Workout",
      fields: [
        { id: "title", width: 7 },
        { id: "wdate", width: 5 },
        { id: "duration", width: 5 },
        { id: "effort", width: 7 },
        "notes",
      ],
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
