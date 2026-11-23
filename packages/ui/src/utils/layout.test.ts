import {
  applyLayout,
  moveField,
  setFieldWidth,
  snapWidth,
  type LayoutDraft,
} from "./layout";
import type { Model } from "types/model";
import type { ModelDef } from "types/api";

const draft = (): LayoutDraft => ({
  groups: [
    ["a", "b", "c"],
    ["d", "e"],
  ],
  widths: { a: 100, b: 50, c: 50, d: 100, e: 100 },
});

describe("layout", () => {
  it("moves a field in its group", () => {
    expect(moveField(draft(), "a", 0, 2).groups[0]).toEqual(["b", "a", "c"]);
    expect(moveField(draft(), "c", 0, 0).groups[0]).toEqual(["c", "a", "b"]);
    expect(moveField(draft(), "a", 0).groups[0]).toEqual(["b", "c", "a"]);
  });
  it("moves a field to another group", () => {
    const d = moveField(draft(), "b", 1, 1);
    expect(d.groups).toEqual([
      ["a", "c"],
      ["d", "b", "e"],
    ]);
  });
  it("snaps widths to 5%, between 10 and 100", () => {
    expect(snapWidth(33)).toBe(35);
    expect(snapWidth(2)).toBe(10);
    expect(snapWidth(140)).toBe(100);
    expect(setFieldWidth(draft(), "a", 48).widths.a).toBe(50);
  });
  it("applies the layout to the stored model", () => {
    const def = {
      id: "m",
      fields: [
        { id: "a", type: "text", label: "A" },
        { id: "b", type: "text", label: "B", width: 50 },
        { id: "c", type: "text", label: "C", width: 50 },
        { id: "d", type: "text", label: "D" },
        { id: "e", type: "text", label: "E" },
      ],
      groups: [
        { id: "g1", label: "G1", width: 60, fields: ["a", "b", "c"] },
        { id: "g2", label: "G2", width: 40, fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    let d = moveField(draft(), "e", 0, 0);
    d = setFieldWidth(d, "b", 100);
    d = setFieldWidth(d, "a", 30);
    const out = applyLayout(def, {} as Model, d);
    expect(out.groups).toEqual([
      { id: "g1", label: "G1", width: 60, fields: ["e", "a", "b", "c"] },
      { id: "g2", label: "G2", width: 40, fields: ["d"] },
    ]);
    const w = Object.fromEntries(out.fields.map((f) => [f.id, f.width]));
    expect(w).toEqual({
      a: 30,
      b: undefined,
      c: 50,
      d: undefined,
      e: undefined,
    });
    expect("width" in out.fields[1]).toBe(false);
  });
  it("adds the default groups when the model has none", () => {
    const def = {
      id: "m",
      fields: [{ id: "a", type: "text", label: "A" }],
    } as unknown as ModelDef;
    const model = {
      groups: [{ id: "g1", type: "panel", label: "M", fields: ["a"] }],
    } as Model;
    const out = applyLayout(def, model, {
      groups: [["a"]],
      widths: { a: 100 },
    });
    expect(out.groups).toEqual([
      { id: "g1", type: "panel", label: "M", fields: ["a"] },
    ]);
  });
});
