import { describe, expect, it } from "vitest";
import { buildModel, inferConfig, sourceColumns } from "./csvImport";

describe("csvImport: source columns", () => {
  it("maps the included fields to their column names", () => {
    const csv = {
      headers: ["Wine Name", "Year", "Notes"],
      rows: [["Margaux", "2015", "nice"]],
      delimiter: ",",
    };
    const config = inferConfig(csv, "wines.csv");
    config.fields[2].include = false;
    expect(sourceColumns(csv, config)).toEqual({
      wine_name: "Wine Name",
      year: "Year",
    });
    expect(buildModel(config).titleField).toBe("wine_name");
  });
});
