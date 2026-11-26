import { isJsonFile, parseJsonRecords } from "./jsonData";
import { buildRecords, inferConfig } from "./csvImport";

describe("jsonData", () => {
  it("detects JSON files", () => {
    expect(isJsonFile("a.json", "")).toBe(true);
    expect(isJsonFile("a.txt", '  [{"a":1}]')).toBe(true);
    expect(isJsonFile("a.csv", "a,b\n1,2")).toBe(false);
  });

  it("reads a list of records", () => {
    const d = parseJsonRecords(
      '[{"name":"A","n":1,"ok":true},{"name":"B","tags":["x"],"n":null}]',
    );
    expect(d.headers).toEqual(["name", "n", "ok", "tags"]);
    expect(d.rows).toEqual([
      ["A", "1", "true", ""],
      ["B", "", "", '["x"]'],
    ]);
  });

  it("reads the list in an object, a single object, and JSON5", () => {
    expect(parseJsonRecords('{"data":[{"a":1}],"total":1}').rows).toEqual([
      ["1"],
    ]);
    expect(parseJsonRecords("{ a: 'x', }").rows).toEqual([["x"]]);
  });

  it("refuses what has no records", () => {
    expect(() => parseJsonRecords("[1,2]")).toThrow();
    expect(() => parseJsonRecords("{ bad")).toThrow();
  });

  it("guesses the types, nested values are json", () => {
    const d = parseJsonRecords(
      '[{"name":"A","n":1,"ok":true,"specs":{"c":"red"}},{"name":"B","n":2,"ok":false,"specs":{"c":"blue"}}]',
    );
    const c = inferConfig(d, "things.json");
    expect(c.id).toBe("things");
    expect(c.fields.map((f) => f.type)).toEqual([
      "text",
      "integer",
      "boolean",
      "json",
    ]);
    expect(buildRecords(d, c)[0]).toEqual({
      name: "A",
      n: 1,
      ok: true,
      specs: { c: "red" },
    });
  });
});
