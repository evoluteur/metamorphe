// - saved filters of the lists: "entity" is the object, "filters" as in the
// - url of a list
export const selection = [
  {
    name: "Work to do",
    entity: "todo",
    description: "Open tasks at work, the most urgent first.",
    filters: { category: "in.2", complete: "0", order: "duedate.asc" },
  },
  {
    name: "Projects",
    entity: "todo",
    description: "Tasks of the projects.",
    filters: { category: "in.3" },
  },
  {
    name: "Recurring dreams",
    entity: "dream",
    description: "Dreams that come back.",
    filters: { recurring: "1", order: "dreamdate.desc" },
  },
  {
    name: "Lucid dreams",
    entity: "dream",
    description: "Dreams where I knew I was dreaming.",
    filters: { lucid: "1" },
  },
];
