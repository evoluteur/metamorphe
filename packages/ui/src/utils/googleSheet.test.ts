import { parseSheetUrl, sheetCsvUrl } from "./googleSheet";

describe("googleSheet", () => {
  it("reads the spreadsheet and the tab of a link", () => {
    expect(
      parseSheetUrl(
        "https://docs.google.com/spreadsheets/d/1AbC-d_9/edit#gid=123",
      ),
    ).toEqual({ id: "1AbC-d_9", gid: "123" });
    expect(
      parseSheetUrl(
        "https://docs.google.com/spreadsheets/d/1AbC/edit?usp=sharing",
      ),
    ).toEqual({ id: "1AbC" });
    expect(parseSheetUrl("https://example.com/x")).toBeNull();
  });

  it("gives the url of the CSV", () => {
    expect(sheetCsvUrl({ id: "1AbC", gid: "123" })).toBe(
      "https://docs.google.com/spreadsheets/d/1AbC/gviz/tq?tqx=out:csv&headers=1&gid=123",
    );
    expect(sheetCsvUrl({ id: "1AbC" })).not.toContain("gid");
  });
});
