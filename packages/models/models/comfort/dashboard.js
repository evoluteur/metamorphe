/*
	Evolutility Model for Dashboard
	https://github.com/evoluteur/evolutility-models
	(c) 2026 Olivier Giulieri
*/

export const dashboard = {
  id: "dashboard",
  world: "designer",
  title: "Dashboard",
  // icon: "/designer/dash.png",
  name: "dashboard",
  namePlural: "dashboards",
  titleField: "name",
  table: "evol_dashboard",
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
  collections: [
    {
      id: "dashItems",
      title: "Items",
      table: "evol_dashboard_item",
      column: "dashboard_id",
      object: "dashboarditem",
      orderBy: "name",
      order: "desc",
      fields: ["name", "object", "field", "description"],
    },
  ],
};
