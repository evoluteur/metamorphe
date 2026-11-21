/*
	Evolutility Model for Model : Object > Nested Collection
	https://github.com/evoluteur/evolutility-models
	(c) 2023 Olivier Giulieri
*/

export const handpickedset = {
  id: "hpSet",
  world: "comfort",
  title: "Hand-picked set",
  icon: "/comfort/handpicked.png",
  name: "hand-picked set",
  namePlural: "hand-picked sets",
  titleField: "name",
  table: "evol_hp_set",
  position: 40,
  fields: [
    {
      id: "name",
      column: "name",
      label: "Name",
      type: "text",
      maxLength: 200,
      inMany: true,
      width: 62,
      required: true,
      inSearch: true,
    },
    {
      id: "object",
      label: "Object",
      type: "lov",
      object: "object",
      required: true,
      inMany: true,
      noCharts: true,
      width: 38,
      column: "object_id",
      lovTable: "evol_object",
      lovColumn: "title",
      deleteTrigger: true,
    },
    {
      id: "description",
      label: "Description",
      type: "textmultiline",
      column: "description",
      maxLength: 250,
      width: 100,
      height: 3,
      inSearch: true,
    },
  ],
};
