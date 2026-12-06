/*
	Metamorphe Model for the Tarot cards (world "Spirituality"): the 78
	cards (22 major arcana, 56 minor arcana in 4 suits) w/ their keywords,
	light and shadow meanings, and fortune telling. Table "spirit_tarot".
	Data: data/spirituality/tarot-data.js (from Mark McElroy's "A Guide to Tarot
	Meanings").
	(c) 2026 Olivier Giulieri
*/

import { FieldType, type Model } from "../../scripts/types.ts";

export const tarot = {
  id: "tarot",
  oid: 150,
  active: true,
  position: 72,
  world: "spirituality",
  icon: "tarot.svg",
  title: "Tarot",
  table: "spirit_tarot",
  name: "card",
  namePlural: "cards",
  titleField: "name",
  noStats: true,
  groups: [
    {
      type: "panel",
      label: "Card",
      width: 12,
      fields: ["name", "suit", "rank", "image", "keywords"],
    },
    { type: "tab", label: "Light" },
    {
      type: "panel",
      label: "Light meanings",
      width: 12,
      fields: ["meanings_light"],
    },
    { type: "tab", label: "Shadow" },
    {
      type: "panel",
      label: "Shadow meanings",
      width: 12,
      fields: ["meaning_shadow"],
    },
    { type: "tab", label: "Fortune telling" },
    {
      type: "panel",
      label: "Fortune telling",
      width: 12,
      fields: ["fortune_telling"],
    },
  ],
  fields: [
    {
      id: "name",
      type: FieldType.text,
      label: "Name",
      column: "name",
      required: true,
      maxLength: 100,
      width: 8,
      inMany: true,
      inSearch: true,
    },
    {
      id: "suit",
      type: FieldType.lov,
      label: "Suit",
      column: "suit_id",
      lovTable: "spirit_tarot_suit",
      list: [
        { id: 1, text: "Major Arcana" },
        { id: 2, text: "Wands" },
        { id: 3, text: "Cups" },
        { id: 4, text: "Swords" },
        { id: 5, text: "Coins" },
      ],
      required: true,
      width: 2,
      inMany: true,
    },
    {
      id: "rank",
      type: FieldType.text,
      label: "Rank",
      help: "0 to 21 (major arcana), 1 to 10, page, knight, queen, king.",
      column: "rank",
      maxLength: 20,
      width: 2,
      inMany: true,
    },
    {
      id: "image",
      type: FieldType.image,
      label: "Image",
      column: "image",
      width: 12,
      inMany: true,
    },
    {
      id: "keywords",
      type: FieldType.text,
      label: "Keywords",
      column: "keywords",
      isArray: true,
      width: 12,
      inMany: true,
      inSearch: true,
    },
    {
      id: "meanings_light",
      type: FieldType.text,
      label: "Light meanings",
      column: "meanings_light",
      isArray: true,
      width: 12,
      inSearch: true,
    },
    {
      id: "meaning_shadow",
      type: FieldType.text,
      label: "Shadow meanings",
      column: "meaning_shadow",
      isArray: true,
      width: 12,
      inSearch: true,
    },
    {
      id: "fortune_telling",
      type: FieldType.text,
      label: "Fortune telling",
      column: "fortune_telling",
      isArray: true,
      width: 12,
      inSearch: true,
    },
  ],
} satisfies Model;
