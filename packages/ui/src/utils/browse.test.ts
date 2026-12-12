import { getModel } from "utils/moMa";
import {
  browseFieldWidth,
  browseGroups,
  isEmptyValue,
  urlDomain,
} from "./browse";
import type { Field, Model } from "types/model";

const f = (type: Field["type"], extra: Partial<Field> = {}): Field =>
  ({ id: "x", label: "X", type, ...extra }) as Field;

describe("browse", () => {
  it("knows empty values", () => {
    expect(isEmptyValue(f("text"), "")).toBe(true);
    expect(isEmptyValue(f("text"), null)).toBe(true);
    expect(isEmptyValue(f("integer"), 0)).toBe(false);
    expect(isEmptyValue(f("boolean"), false)).toBe(true);
    expect(isEmptyValue(f("lov"), { id: null, name: "" })).toBe(true);
    expect(isEmptyValue(f("lov"), { id: 2, name: "Work" })).toBe(false);
    expect(isEmptyValue(f("text", { isArray: true }), [])).toBe(true);
    expect(isEmptyValue(f("json"), {})).toBe(true);
  });

  it("uses the widths of the Edit view", () => {
    const p = { fields: ["x", "y"], widths: { x: 5 } };
    expect(browseFieldWidth(p, "x", false)).toBe(5);
    expect(browseFieldWidth(p, "x", true)).toBe(12);
    expect(browseFieldWidth(p, "y", false)).toBe(12);
  });

  it("has the panels of the Edit view, w/o the empty fields and panels", () => {
    const m = getModel("todo") as Model;
    const data = { id: 1, title: "Milk", duedate: "2026-01-01" };
    const { groups, nbEmpty } = browseGroups(m, data, false);
    expect(groups.map((g) => g.group)).toEqual(
      m.layout?.filter((g) => g.fields.some((fid) => fid in data)),
    );
    const ids = groups.flatMap((g) => g.fields.map((x) => x.id));
    expect(ids).toEqual(["title", "duedate"]);
    expect(nbEmpty).toBeGreaterThan(0);
    const all = browseGroups(m, data, true).groups;
    expect(all.length).toBe(m.layout?.length);
    expect(all.flatMap((g) => g.fields).length).toBe(ids.length + nbEmpty);
  });

  it("shows the domain of links", () => {
    expect(urlDomain("https://www.bdfugue.com/carmen-mc-callum")).toBe(
      "bdfugue.com",
    );
    expect(urlDomain("not a url")).toBe("not a url");
  });
});
