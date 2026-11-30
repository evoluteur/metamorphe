import {
  filterFields,
  startsFilterGroup,
  parseFilters,
  filterParam,
  setFilter,
  removeFilter,
  setSearch,
  clearFilters,
  filterValueText,
  fieldOperators,
} from "./advancedFilter";
import type { Field, Model } from "types/model";
import { getModel, setModels } from "utils/moMa";
import todo from "../fixtures/todo";
import config from "config";

const fields = [
  { id: "title", type: "text", label: "Title" },
  { id: "priority", type: "lov", label: "Priority" },
  { id: "complete", type: "boolean", label: "Complete" },
  { id: "duedate", type: "date", label: "Due date" },
] as Field[];

describe("filters utils", () => {
  it("reads one value (or eq) of a list of values as 'is any of' (urls of the chat)", () => {
    expect(parseFilters({ priority: "2" }, fields)).toEqual([
      { fieldId: "priority", operator: "in", value: "2" },
    ]);
    expect(parseFilters({ priority: "eq.3" }, fields)).toEqual([
      { fieldId: "priority", operator: "in", value: "3" },
    ]);
    expect(parseFilters({ priority: "nn" }, fields)).toEqual([
      { fieldId: "priority", operator: "nn", value: "" },
    ]);
  });

  it("parses filters from the query and ignores reserved/unknown params", () => {
    const q = {
      title: "ct.abc.d",
      priority: "in.1,2",
      complete: "1",
      order: "title.asc",
      page: 2,
      search: "x",
      foo: "eq.1",
    };
    expect(parseFilters(q, fields)).toEqual([
      { fieldId: "title", operator: "ct", value: "abc.d" },
      { fieldId: "priority", operator: "in", value: "1,2" },
      { fieldId: "complete", operator: "1", value: "" },
    ]);
  });

  it("builds URL values", () => {
    expect(filterParam({ fieldId: "a", operator: "sw", value: "z" })).toBe(
      "sw.z",
    );
    expect(filterParam({ fieldId: "a", operator: "nn", value: "z" })).toBe(
      "nn",
    );
  });

  it("sets, replaces and removes filters (and resets paging)", () => {
    const q = { page: 3, order: "title.asc", title: "ct.a" };
    expect(
      setFilter(q, { fieldId: "duedate", operator: "gt", value: "2026-01-01" }),
    ).toEqual({ order: "title.asc", title: "ct.a", duedate: "gt.2026-01-01" });
    expect(
      setFilter(q, { fieldId: "complete", operator: "0", value: "" }, "title"),
    ).toEqual({ order: "title.asc", complete: "0" });
    expect(removeFilter(q, "title")).toEqual({ order: "title.asc" });
    expect(setSearch(q, "abc")).toEqual({
      order: "title.asc",
      title: "ct.a",
      search: "abc",
    });
    expect(clearFilters({ ...q, search: "x" })).toEqual({ order: "title.asc" });
  });

  it("shows lov names instead of ids", () => {
    const list = [
      { id: 1, text: "High" },
      { id: 2, text: "Low" },
    ];
    expect(
      filterValueText(
        { fieldId: "priority", operator: "in", value: "1,2" },
        list,
      ),
    ).toBe("High, Low");
  });

  it("gives operators by field type", () => {
    expect(fieldOperators(fields[2])).toEqual(["1", "0"]);
    expect(fieldOperators(fields[1])).toContain("in");
    expect(fieldOperators(fields[3])).toContain("gte");
  });

  it("has no visibility filter when the option is off", () => {
    config.withVisibility = false;
    const todo = getModel("todo") as Model;
    expect(filterFields(todo).map((f) => f.id)).not.toContain("visibility");
  });

  it("adds favorite, comments, tag and visibility to the fields", () => {
    config.withVisibility = true;
    const todo = getModel("todo") as Model;
    const ids = filterFields(todo).map((f) => f.id);
    expect(ids.slice(-8)).toEqual([
      "_favorite",
      "_comments",
      "_tag",
      "visibility",
      "_created_at",
      "_updated_at",
      "_created_by",
      "_updated_by",
    ]);
    // - separators before favorite and before created...
    const all = filterFields(todo);
    const starts = all
      .map((f, idx) => (startsFilterGroup(all, idx) ? f.id : null))
      .filter(Boolean);
    expect(starts).toEqual(["_favorite", "_created_at"]);
    expect(
      filterFields({ ...todo, dataSource: "models" }).map((f) => f.id),
    ).not.toContain("_favorite");
    const fields = filterFields(todo);
    const byId = (id: string) => fields.find((f) => f.id === id) as Field;
    expect(fieldOperators(byId("_tag"))).toEqual(["eq"]);
    expect(fieldOperators(byId("visibility"))).toEqual(["in"]);
    config.withVisibility = false;
    // - a tag: its name only in the url
    const q = setFilter(
      {},
      { fieldId: "_tag", operator: "eq", value: "urgent" },
    );
    expect(q._tag).toBe("urgent");
    expect(parseFilters({ _tag: "urgent", _favorite: "1" }, fields)).toEqual([
      { fieldId: "_tag", operator: "eq", value: "urgent" },
      { fieldId: "_favorite", operator: "1", value: "" },
    ]);
  });
});

describe("filters on the rows of a collection", () => {
  // - a list w/ its tasks (collection of the model "todo")
  const project = {
    id: "project",
    title: "Projects",
    name: "project",
    namePlural: "projects",
    fields: [{ id: "name", type: "text", label: "Name" }],
    collections: [
      { id: "tasks", title: "Tasks", object: "todo", column: "project_id" },
    ],
  };
  beforeAll(() => setModels([todo, project] as never[]));
  afterAll(() => setModels([todo] as never[]));

  it("adds the fields of the collections, after the fields of the model", () => {
    const fields = filterFields(getModel("project") as Model);
    const ids = fields.map((f) => f.id);
    expect(ids.slice(0, 2)).toEqual(["name", "tasks.title"]);
    expect(ids).toContain("tasks.category");
    const cat = fields.find((f) => f.id === "tasks.category")!;
    expect(cat.label).toBe("Tasks › Category");
    expect(cat.type).toBe("lov");
    // - a separator before the collection, and after it
    const first = ids.indexOf("tasks.title");
    expect(startsFilterGroup(fields, first)).toBe(true);
    expect(startsFilterGroup(fields, first + 1)).toBe(false);
    expect(startsFilterGroup(fields, ids.indexOf("_favorite"))).toBe(true);
  });

  it("parses their filters", () => {
    const fields = filterFields(getModel("project") as Model);
    expect(
      parseFilters(
        { "tasks.category": "in.1,2", "tasks.title": "ct.milk" },
        fields,
      ),
    ).toEqual([
      { fieldId: "tasks.category", operator: "in", value: "1,2" },
      { fieldId: "tasks.title", operator: "ct", value: "milk" },
    ]);
  });
});

describe("filters on the record of a lov field", () => {
  // - a note about a task (lov field "task" to the model "todo")
  const note = {
    id: "note",
    title: "Notes",
    name: "note",
    namePlural: "notes",
    fields: [
      { id: "text", type: "text", label: "Text" },
      { id: "task", type: "lov", label: "Task", object: "todo" },
    ],
  };
  beforeAll(() => setModels([todo, note] as never[]));
  afterAll(() => setModels([todo] as never[]));

  it("adds the fields of its object, after the fields of the model", () => {
    const fields = filterFields(getModel("note") as Model);
    const ids = fields.map((f) => f.id);
    expect(ids.slice(0, 3)).toEqual(["text", "task", "task.title"]);
    const cat = fields.find((f) => f.id === "task.category")!;
    expect(cat.label).toBe("Task › Category");
    expect(cat.type).toBe("lov");
    // - a separator before them
    expect(startsFilterGroup(fields, ids.indexOf("task.title"))).toBe(true);
  });

  it("parses their filters", () => {
    const fields = filterFields(getModel("note") as Model);
    expect(parseFilters({ "task.category": "in.1,2" }, fields)).toEqual([
      { fieldId: "task.category", operator: "in", value: "1,2" },
    ]);
  });
});
