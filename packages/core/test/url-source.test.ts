import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cellValue,
  columnIndexes,
  downloadUrl,
  fetchUrl,
  isPrivateIp,
  parseCsv,
  parseJson,
  urlLabel,
  urlRows,
} from "../src/url-source.ts";
import type { Field, Model } from "../src/types.ts";

const model = {
  id: "wine",
  title: "Wines",
  titleField: "name",
  fields: [
    { id: "name", type: "text", label: "Name" },
    { id: "year", type: "integer", label: "Vintage" },
    { id: "price", type: "money", label: "Price" },
    { id: "color", type: "lov", label: "Color" },
    { id: "drunk", type: "boolean", label: "Drunk" },
    { id: "bought", type: "date", label: "Bought on" },
    { id: "winery", type: "lov", label: "Winery", object: "winery" },
  ],
} as unknown as Model;

describe("url-source: links", () => {
  it("Google Sheet -> CSV of its tab", () => {
    assert.equal(
      downloadUrl("https://docs.google.com/spreadsheets/d/abc-1_x/edit#gid=42"),
      "https://docs.google.com/spreadsheets/d/abc-1_x/gviz/tq?tqx=out:csv&headers=1&gid=42",
    );
    assert.equal(
      urlLabel("https://docs.google.com/spreadsheets/d/abc/edit"),
      "Google Sheet",
    );
  });
  it("GitHub file page -> raw file", () => {
    assert.equal(
      downloadUrl("https://github.com/u/r/blob/main/data/a.csv"),
      "https://raw.githubusercontent.com/u/r/main/data/a.csv",
    );
  });
  it("other links: as is, labeled by host", () => {
    assert.equal(downloadUrl(" https://x.org/a.json "), "https://x.org/a.json");
    assert.equal(urlLabel("https://www.example.com/a.csv"), "example.com");
  });
  it("private addresses", () => {
    for (const ip of [
      "127.0.0.1",
      "10.1.2.3",
      "192.168.0.9",
      "172.20.0.1",
      "169.254.169.254",
      "::1",
      "fd00::1",
      "::ffff:10.0.0.1",
    ]) {
      assert.equal(isPrivateIp(ip), true, ip);
    }
    for (const ip of ["8.8.8.8", "172.32.0.1", "2606:4700::1111"]) {
      assert.equal(isPrivateIp(ip), false, ip);
    }
  });
  it("refuses local and non-http links", async () => {
    await assert.rejects(fetchUrl("http://127.0.0.1/a.csv"), /local network/);
    await assert.rejects(fetchUrl("ftp://example.com/a.csv"), /http/);
    await assert.rejects(fetchUrl("not a link"), /valid link/);
  });
});

describe("url-source: parsing", () => {
  it("CSV w/ quotes and semicolons", () => {
    const t = parseCsv('﻿Name;Note\n"A; b";"say ""hi"""\n\nC;\n');
    assert.deepEqual(t.headers, ["Name", "Note"]);
    assert.deepEqual(t.rows, [
      ["A; b", 'say "hi"'],
      ["C", ""],
    ]);
  });
  it("JSON: list, or object w/ a list", () => {
    const t = parseJson('{"data":[{"a":1,"b":{"x":1}},{"a":2,"c":true}]}');
    assert.deepEqual(t.headers, ["a", "b", "c"]);
    assert.deepEqual(t.rows, [
      ["1", '{"x":1}', ""],
      ["2", "", "true"],
    ]);
    assert.throws(() => parseJson("[1,2]"), /no records/);
  });
});

describe("url-source: records", () => {
  const f = (type: string) => ({ id: "x", type }) as Field;
  it("values by field type", () => {
    assert.equal(cellValue("42", f("integer")), 42);
    assert.equal(cellValue("4.5x", f("integer")), null);
    assert.equal(cellValue("$12,5", f("money")), 12.5);
    assert.equal(cellValue("Yes", f("boolean")), true);
    assert.equal(cellValue("2/7/2024", f("date")), "2024-02-07");
    assert.equal(cellValue("2024-03-01T10:00", f("date")), "2024-03-01");
    assert.deepEqual(cellValue('{"a":1}', f("json")), { a: 1 });
    assert.equal(cellValue("  ", f("text")), null);
  });
  it("columns by mapping, id or label; links to objects ignored", () => {
    const idx = columnIndexes(
      model,
      ["Wine", "Vintage", "price", "Color", "Winery"],
      { name: "Wine" },
    );
    assert.deepEqual(
      [...idx.entries()],
      [
        ["name", 0],
        ["year", 1],
        ["price", 2],
        ["color", 3],
      ],
    );
  });
  it("rows -> records (lov as text, rows w/o title skipped)", () => {
    const rows = urlRows(
      model,
      {
        headers: ["Wine", "Vintage", "Color", "Drunk"],
        rows: [
          ["Margaux", "2015", "Red", "no"],
          ["", "2019", "White", "yes"],
        ],
      },
      { name: "Wine" },
    );
    assert.deepEqual(rows, [
      { name: "Margaux", year: 2015, color: "Red", drunk: false },
    ]);
  });
  it("title column missing: error", () => {
    assert.throws(
      () => urlRows(model, { headers: ["Vintage"], rows: [["2015"]] }),
      /column of the title/,
    );
  });
});
