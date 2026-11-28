import { describe, expect, it } from "vitest";
import { selectionFilters } from "./AddToSelections";

describe("selectionFilters", () => {
  it("keeps filters, search and sort, not the page", () => {
    expect(
      selectionFilters({
        category: "in.1,2",
        search: "milk",
        order: "duedate.asc",
        page: 2,
        pageSize: 50,
        complete: "",
      }),
    ).toEqual({ category: "in.1,2", search: "milk", order: "duedate.asc" });
  });
});
