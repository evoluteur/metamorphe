// - (tests) small models of the dashboards and their graphs
export const dashboard = {
  id: "dashboard",
  title: "Dashboards",
  name: "dashboard",
  namePlural: "dashboards",
  world: "dashboards",
  titleField: "name",
  fields: [{ id: "name", type: "text", label: "Name" }],
};
export const dashboardGraph = {
  id: "dashboard_graph",
  title: "Graph",
  name: "graph",
  namePlural: "graphs",
  world: "dashboards",
  titleField: "title",
  fields: [
    { id: "title", type: "text", label: "Title" },
    { id: "dashboard", type: "lov", label: "Dashboard", object: "dashboard" },
    { id: "entity", type: "text", label: "Object" },
    { id: "field", type: "text", label: "Field" },
    { id: "chartType", type: "lov", label: "Chart" },
    { id: "width", type: "integer", label: "Width" },
    { id: "position", type: "integer", label: "Position" },
    { id: "filters", type: "text", label: "Filters" },
  ],
};
