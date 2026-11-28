import { pickUrl, selectionQuery, sortedQuery } from "./navPicks";

describe("selections in the menu", () => {
  it("turns the filters of a selection into the query of its list", () => {
    expect(
      selectionQuery({ category: "in.1,2", complete: 0, search: "milk" }),
    ).toBe("category=in.1%2C2&complete=0&search=milk");
    // - JSON in a text, or a query string
    expect(selectionQuery('{"priority":"in.1"}')).toBe("priority=in.1");
    expect(selectionQuery("?category=in.3")).toBe("category=in.3");
    // - nothing to filter
    expect(selectionQuery(null)).toBe("");
    expect(selectionQuery({ a: "", b: null })).toBe("");
  });

  it("compares queries whatever their order (w/o the page)", () => {
    expect(sortedQuery("?b=2&a=1&page=3")).toBe(sortedQuery("a=1&b=2"));
    expect(sortedQuery("a=1")).not.toBe(sortedQuery("a=2"));
  });
});

describe("pickUrl", () => {
  it("opens the filtered list of a selection", () => {
    expect(
      pickUrl("selection", {
        id: 1,
        entity: "todo",
        filters: { search: "milk" },
      }),
    ).toBe("/apps/todo/list?search=milk");
  });

  it("other records: the usual page", () => {
    expect(pickUrl("todo", { id: 1, entity: "todo" })).toBeNull();
    expect(pickUrl("selection", { id: 1, entity: "gone" })).toBeNull();
  });
});
