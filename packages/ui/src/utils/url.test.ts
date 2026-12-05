import { describe, expect, it } from "vitest";
import { parseQuery } from "./url";

describe("parseQuery", () => {
  it("parses the query string", () => {
    expect(parseQuery("a=1&b=x")).toEqual({ a: "1", b: "x" });
    expect(parseQuery("")).toBeNull();
  });

  it('"ids" (url of the Compare view): the filter on the ids', () => {
    expect(parseQuery("ids=263,352,317&order=title.asc")).toEqual({
      id: "in.263,352,317",
      order: "title.asc",
    });
  });

  it("keeps the valid ids only, and an existing filter on the ids", () => {
    expect(parseQuery("ids=4,x,7")).toEqual({ id: "in.4,7" });
    expect(parseQuery("ids=x")).toEqual({});
    expect(parseQuery("ids=4&id=in.9")).toEqual({ id: "in.9" });
  });
});
