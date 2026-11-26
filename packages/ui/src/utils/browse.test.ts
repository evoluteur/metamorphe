import { getModel } from "utils/moMa";
import {
  chipFields,
  detailGroups,
  heroField,
  heroOnRight,
  isEmptyValue,
  isWideField,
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

  it("finds the image, the chips and the wide fields", () => {
    const m = {
      id: "m",
      titleField: "title",
      fields: [
        f("text", { id: "title" }),
        f("image", { id: "pix" }),
        f("boolean", { id: "done", label: "Done" }),
        f("boolean", { id: "late" }),
        f("lov", { id: "lang", lovIcon: true }),
        f("textmultiline", { id: "notes" }),
      ],
    } as Model;
    const data = {
      title: "A",
      pix: "a.jpg",
      done: true,
      late: false,
      lang: { id: 1, name: "French", icon: "fr.png" },
    };
    expect(heroField(m, data)?.id).toBe("pix");
    expect(heroField(m, { ...data, pix: null })).toBeUndefined();
    expect(chipFields(m, data).map((x) => x.id)).toEqual(["done", "lang"]);
    expect(isWideField(f("textmultiline", { width: 50 }))).toBe(true);
    expect(isWideField(f("text", { width: 50 }))).toBe(false);
  });

  it("groups the details w/o title, hero, chips, and hides empty fields", () => {
    const m = getModel("todo") as Model;
    const data = { id: 1, title: "Milk", duedate: "2026-01-01" };
    const { groups, nbEmpty } = detailGroups(m, data, false);
    const ids = groups.flatMap((g) => g.fields.map((x) => x.id));
    expect(ids).toEqual(["duedate"]);
    expect(nbEmpty).toBeGreaterThan(0);
    const all = detailGroups(m, data, true).groups.flatMap((g) =>
      g.fields.map((x) => x.id),
    );
    expect(all).not.toContain("title");
    expect(all.length).toBe(ids.length + nbEmpty);
  });

  it("shows the domain of links", () => {
    expect(urlDomain("https://www.bdfugue.com/carmen-mc-callum")).toBe(
      "bdfugue.com",
    );
    expect(urlDomain("not a url")).toBe("not a url");
  });
  it("puts the image on the side of its group (as in Edit)", () => {
    const img = f("image", { id: "pix" });
    const m = (groups: string[][]) =>
      ({ fields: [img], groups: groups.map((g) => ({ fields: g })) }) as Model;
    expect(heroOnRight(m([["title"], ["pix"]]), img)).toBe(true);
    expect(heroOnRight(m([["pix"], ["title"]]), img)).toBe(false);
  });
});
