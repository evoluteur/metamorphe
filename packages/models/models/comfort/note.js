/*
	Evolutility Model for Model : Object > Nested Collection
	https://github.com/evoluteur/evolutility-models
	(c) 2023 Olivier Giulieri
*/

export const note = {
  // TODO: Date & author fields
  id: "note",
  world: "comfort",
  title: "Notes",
  icon: "/designer/notes.png",
  schema: "evolutility",
  name: "note",
  namePlural: "notes",
  titleField: "name",
  table: "evol_note",
  position: 40,
  fields: [
    {
      id: "name",
      column: "name",
      label: "Title",
      type: "text",
      maxLength: 200,
      inMany: true,
      width: 62,
      //"required": true,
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
      width: 24,
      column: "object_id",
      lovTable: "evol_object",
      lovColumn: "title",
      deleteTrigger: true,
    },
    {
      id: "recID",
      label: "Record ID",
      type: "integer",
      required: true,
      width: 14,
      column: "record_id",
      inMany: true,
    },
    {
      id: "shortDesc",
      label: "Short description",
      type: "textmultiline",
      column: "description_short",
      maxLength: 280,
      width: 100,
      height: 2,
      inSearch: true,
      inMany: true,
    },
    {
      id: "description",
      label: "Description",
      type: "textmultiline",
      column: "description",
      maxLength: 2000,
      width: 100,
      height: 4,
      inSearch: true,
    },
  ],
};
