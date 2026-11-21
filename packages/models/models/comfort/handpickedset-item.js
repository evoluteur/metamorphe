/*
	Evolutility Model for Hand-picked set
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const handpickedsetItem = {
  id: "hpSetItem",
  world: "comfort",
  title: "Hand-picked item",
  icon: "/comfort/handpicked.png",
  schema: "evolutility",
  name: "hand-picked item",
  namePlural: "hand-picked items",
  titleField: "label",
  table: "evol_hp_set_item",
  position: 40,
  fields: [
    {
      id: "recID",
      label: "Record ID",
      type: "integer",
      required: true,
      width: 38,
      column: "record_id",
      inMany: true,
    },
    {
      id: "handpickset",
      label: "Handpicked set",
      type: "lov",
      required: true,
      width: 38,
      column: "record_id",
      inMany: true,
      object: "handpickedset",
    },
    // {
    //   id: "object",
    //   label: "Object",
    //   type: "lov",
    //   object: "object",
    //   required: true,
    //   inMany: true,
    //   noCharts: true,
    //   width: 38,
    //   column: "object_id",
    //   lovTable: "evol_object",
    //   lovColumn: "title",
    // },
    {
      id: "position",
      column: "position",
      label: "Position",
      type: "integer",
      inMany: true,
      width: 18,
    },
  ],
};
