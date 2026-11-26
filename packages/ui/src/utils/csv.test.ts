import { dropEmptyColumns, detectDelimiter, parseCsv } from "./csv";
import {
  buildModel,
  buildRecords,
  checkConfig,
  convertValue,
  inferConfig,
  inferType,
  lovFieldValues,
  lovValues,
  slug,
} from "./csvImport";

describe("csv", () => {
  it("parses quotes, commas and line breaks in values", () => {
    const csv = parseCsv('name,notes\n"Doe, John","said ""hi""\nbye"\nAnn,\n');
    expect(csv.headers).toEqual(["name", "notes"]);
    expect(csv.rows).toEqual([
      ["Doe, John", 'said "hi"\nbye'],
      ["Ann", ""],
    ]);
  });
  it("detects the delimiter, handles BOM and CRLF", () => {
    expect(detectDelimiter("a;b;c")).toBe(";");
    expect(detectDelimiter('"a,b"\tc')).toBe("\t");
    const csv = parseCsv("﻿a;b\r\n1;2\r\n\r\n3;4");
    expect(csv.headers).toEqual(["a", "b"]);
    expect(csv.rows).toEqual([
      ["1", "2"],
      ["3", "4"],
    ]);
  });
  it("pads short rows", () => {
    expect(parseCsv("a,b,c\n1").rows).toEqual([["1", "", ""]]);
  });
});

describe("csvImport", () => {
  it("makes ids from headers", () => {
    expect(slug("Release Date (UTC)")).toBe("release_date_utc");
    expect(slug("Café")).toBe("cafe");
    expect(slug("2nd")).toBe("f_2nd");
  });
  it("infers types", () => {
    expect(inferType(["1", "20", ""])).toBe("integer");
    expect(inferType(["1.5", "2"])).toBe("decimal");
    expect(inferType(["yes", "no"])).toBe("boolean");
    expect(inferType(["0", "1"])).toBe("integer");
    expect(inferType(["2024-02-07", "2023-10-22"])).toBe("date");
    expect(inferType(["2/7/2024"])).toBe("date");
    expect(inferType(["2/7/2024", "2024-03-01"])).toBe("date");
    expect(inferType(["a@b.co"])).toBe("email");
    expect(inferType(["https://x.org"])).toBe("url");
    expect(inferType(["007", "012"])).toBe("text"); // - zero padded ids
    expect(inferType(["abc", "1"])).toBe("text");
    expect(inferType([])).toBe("text");
  });
  const csv = parseCsv("Name,id,Name,Born\nAnn,1,x,2/7/1990\nBob,2,,13/1/1980");
  it("makes unique ids and avoids reserved ones", () => {
    const c = inferConfig(csv, "My People.csv");
    expect(c.id).toBe("my_people");
    expect(c.fields.map((f) => f.id)).toEqual([
      "name",
      "csv_id",
      "name_2",
      "born",
    ]);
    expect(c.fields[3].type).toBe("date");
  });
  it("checks the config", () => {
    const c = inferConfig(csv, "people.csv");
    expect(checkConfig(c, [])).toEqual([]);
    expect(checkConfig(c, ["people"])[0]).toEqual({
      on: "id",
      message: "exists",
    });
    c.fields[2].id = "name";
    expect(checkConfig(c, []).some((p) => p.message === "unique")).toBe(true);
  });
  it("builds the model and the records", () => {
    const c = inferConfig(csv, "people.csv");
    c.fields[1].include = false;
    const m = buildModel(c);
    expect(m.id).toBe("people");
    expect(m.titleField).toBe("name");
    expect(m.fields.map((f) => f.id)).toEqual(["name", "name_2", "born"]);
    expect(buildRecords(csv, c)).toEqual([
      { name: "Ann", name_2: "x", born: "1990-02-07" },
      { name: "Bob", name_2: null, born: "1980-01-13" },
    ]);
  });
  it("converts values", () => {
    expect(convertValue("1,5", "decimal")).toBe(1.5);
    expect(convertValue("Oui", "boolean")).toBe(true);
    expect(convertValue("x", "integer")).toBeNull();
    expect(convertValue("  ", "text")).toBeNull();
  });

  it("lov: the values go in a table, records get the ids of the database", () => {
    const csv = parseCsv(
      "Name,Category\nMonstera,Tropical\nBasil,Herb\nMint, herb \nRock,\nPothos,Tropical\n",
    );
    expect(lovValues(csv, 1)).toEqual(["Herb", "Tropical"]);
    const c = inferConfig(csv, "plants.csv");
    c.fields[1].type = "lov";
    expect(lovFieldValues(csv, c)).toEqual({ category: ["Herb", "Tropical"] });
    // - no list in the model: the values are in the table
    const m = buildModel(c);
    expect(m.fields[1]).toMatchObject({ id: "category", type: "lov" });
    expect(m.fields[1]).not.toHaveProperty("list");
    // - ids from the database
    const ids = { category: { herb: 7, tropical: 12 } };
    expect(buildRecords(csv, c, ids).map((r) => r.category)).toEqual([
      12,
      7,
      7,
      null,
      12,
    ]);
  });
});

describe("dropEmptyColumns", () => {
  it("drops the columns w/ no name and no values, and the empty rows", () => {
    const d = dropEmptyColumns({
      headers: ["a", "", "b", "", ""],
      rows: [
        ["1", "", "x", "y", ""],
        ["", "", "", "", ""],
        ["2", "", "", "", ""],
      ],
      delimiter: ",",
    });
    expect(d.headers).toEqual(["a", "b", ""]);
    expect(d.rows).toEqual([
      ["1", "x", "y"],
      ["2", "", ""],
    ]);
  });
});
