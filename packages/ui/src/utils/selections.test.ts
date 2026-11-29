import {
  applySelections,
  removeAnySelections,
  selectedSelections,
  selectionOp,
} from "./selections";

const sels = [
  { id: 1, name: "Work", filters: { category: "in.1", order: "title.asc" } },
  { id: 2, name: "Late", filters: { complete: "0", category: "in.2" } },
];

describe("selections w/ AND or OR", () => {
  it("reads the selections applied from the url", () => {
    expect(selectedSelections({ _sel: "1,2" })).toEqual(["1", "2"]);
    expect(selectedSelections({})).toEqual([]);
    expect(selectionOp({ _selop: "or" })).toBe("or");
    expect(selectionOp({})).toBe("and");
  });
  it("ANDs the filters (the last one wins on a same field)", () => {
    const q = applySelections({ priority: "in.3" }, sels, ["1", "2"], "and");
    expect(q).toEqual({
      _sel: "1,2",
      _selop: "and",
      category: "in.2",
      order: "title.asc",
      complete: "0",
    });
  });
  it("ORs the selections w/ _any (the sort of the first one)", () => {
    const q = applySelections({}, sels, ["1", "2"], "or");
    expect(q.order).toBe("title.asc");
    expect(JSON.parse(String(q._any))).toEqual([
      { category: "in.1" },
      { complete: "0", category: "in.2" },
    ]);
    expect(removeAnySelections(q)).toEqual({ order: "title.asc" });
  });
  it("clears the filters when no selection is applied", () => {
    expect(applySelections({ order: "x.asc", a: "1" }, sels, [], "or")).toEqual(
      { order: "x.asc" },
    );
  });
});
