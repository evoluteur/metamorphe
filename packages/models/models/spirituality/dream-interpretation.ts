/*
	Metamorphe Model for the Interpretations of the dreams (world
	"Spirituality"): a dream can have many interpretations (collection
	"Interpretations" of the model "dream"), each w/ a date, a title and its
	content (Markdown). Table "spirit_dream_interpretation".
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const dream_interpretation = {
  id: "dream_interpretation",
  oid: 102,
  active: true,
  position: 71,
  world: "spirituality",
  icon: "dream.svg",
  title: "Interpretations",
  table: "spirit_dream_interpretation",
  name: "interpretation",
  namePlural: "interpretations",
  titleField: "title",
  // - second-class object: belongs to its "dream"
  parent: "dream",
  noStats: true,
  fields: [
    {
      id: "dream",
      type: FieldType.lov,
      label: "Dream",
      column: "dream_id",
      object: "dream",
      lovTable: "spirit_dream",
      lovColumn: "title",
      required: true,
      deleteTrigger: true,
      inMany: true,
    },
    {
      id: "interpdate",
      type: FieldType.date,
      label: "Date",
      column: "interp_date",
      required: true,
      inMany: true,
    },
    {
      id: "title",
      type: FieldType.text,
      label: "Title",
      column: "title",
      required: true,
      maxLength: 200,
      inMany: true,
      inSearch: true,
    },
    {
      id: "content",
      type: FieldType.markdown,
      label: "Interpretation",
      column: "content",
      maxLength: 20000,
      height: 10,
      inSearch: true,
    },
  ],
  layout: [
    {
      id: "g1",
      type: "panel",
      label: "Interpretation",
      fields: [
        { id: "dream", width: 7 },
        { id: "interpdate", width: 5 },
        "title",
        "content",
      ],
    },
  ],
} satisfies Model;
