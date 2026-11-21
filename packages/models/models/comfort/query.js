/*
	Evolutility Model for Saved Queries
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const query = {
  id: "query",
  world: "comfort",
  title: "Query",
  // icon: "/designer/query.png",
  name: "query",
  namePlural: "queries",
  titleField: "name",
  table: "evol_query",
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
      inSearch: true,
    },
    {
      id: "query",
      label: "Query",
      type: "json",
      column: "query",
      required: true,
      width: 100,
      height: 4,
    },
    {
      id: "description",
      label: "Description",
      type: "textmultiline",
      column: "description",
      maxLength: 500,
      width: 100,
      height: 3,
      inSearch: true,
    },
  ],
};
