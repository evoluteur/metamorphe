import {
  clearNetworkFilters,
  hasNetworkFilters,
  hiddenObjects,
  objectQuery,
  setNetworkSearch,
  setObjectQuery,
  toggleObject,
} from "./networkFilters";

const params = {
  world: "organizer",
  search: "paris",
  hide: "todo",
  "contact.category": "in.1,2",
  "restaurant.price": "lt.3",
};

describe("networkFilters", () => {
  it("shows and hides objects", () => {
    expect(hiddenObjects(params)).toEqual(["todo"]);
    expect(toggleObject(params, "contact").hide).toBe("todo,contact");
    expect("hide" in toggleObject(params, "todo")).toBe(false);
  });

  it("gives the query of each object", () => {
    expect(objectQuery(params, "contact")).toEqual({
      search: "paris",
      category: "in.1,2",
    });
    expect(objectQuery({ world: "x" }, "contact")).toEqual({});
  });

  it("sets the filters of an object", () => {
    const p = setObjectQuery(params, "contact", {
      search: "paris",
      page: 2,
      lastname: "sw.g",
    });
    expect(p["contact.lastname"]).toBe("sw.g");
    expect(p["contact.category"]).toBeUndefined();
    expect(p["contact.page"]).toBeUndefined();
    expect(p["restaurant.price"]).toBe("lt.3");
  });

  it("search and clear all", () => {
    expect(setNetworkSearch(params, "").search).toBeUndefined();
    expect(clearNetworkFilters(params)).toEqual({ world: "organizer" });
    // - "tags" is an option, not a filter
    expect(clearNetworkFilters({ ...params, tags: "1" })).toEqual({
      world: "organizer",
      tags: "1",
    });
    expect(hasNetworkFilters({ world: "organizer", tags: "1" })).toBe(false);
    expect(hasNetworkFilters({ world: "organizer" })).toBe(false);
    expect(hasNetworkFilters(params)).toBe(true);
  });
});
