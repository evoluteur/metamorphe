import { describe, expect, it } from "vitest";
import { chartLink } from "./chartLink";

describe("chartLink", () => {
  const d = (id: string | number, label = String(id)) => ({
    id,
    label,
    value: 1,
  });
  it("lov: the value w/ the filters of the chart", () => {
    expect(
      chartLink(
        "todo",
        { id: "category", type: "lov" },
        { complete: "0", _type: "pie" },
        d(2, "Work"),
      ),
    ).toBe("/apps/todo/list?complete=0&category=in.2");
  });
  it("replaces a filter on the same field", () => {
    expect(
      chartLink(
        "todo",
        { id: "category", type: "lov" },
        { category: "in.1,2" },
        d(1),
      ),
    ).toBe("/apps/todo/list?category=in.1");
  });
  it("boolean: 1 or 0", () => {
    expect(
      chartLink("todo", { id: "complete", type: "boolean" }, {}, d(0, "No")),
    ).toBe("/apps/todo/list?complete=0");
  });
  it("text: equals the value (encoded)", () => {
    expect(
      chartLink("contact", { id: "city", type: "text" }, {}, d("San José")),
    ).toBe("/apps/contact/list?city=eq.San%20Jos%C3%A9");
  });
  it("range (numbers, dates): between from and to", () => {
    expect(
      chartLink(
        "movie",
        { id: "year", type: "integer" },
        {},
        {
          id: "1980",
          label: "1980 – 2000",
          value: 3,
          from: "1980",
          to: "2000",
        },
      ),
    ).toBe("/apps/movie/list?year=bw.1980%2C2000");
  });
  it("split by a second field (_by): its value too", () => {
    expect(
      chartLink(
        "todo",
        { id: "category", type: "lov" },
        { _by: "complete" },
        { id: 2, label: "Work", value: 3, byId: "1", byLabel: "Yes" },
        { id: "complete", type: "boolean" },
      ),
    ).toBe("/apps/todo/list?category=in.2&complete=1");
  });
  it("no list for Other", () => {
    expect(
      chartLink(
        "contact",
        { id: "city", type: "text" },
        {},
        d("_other", "Other"),
      ),
    ).toBeNull();
  });
});
