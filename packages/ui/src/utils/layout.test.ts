import {
  addPanel,
  setPanelWidth,
  movePanel,
  removePanel,
  setPanelLabel,
  applyLayout,
  layoutFromModel,
  moveField,
  colsToWidth,
  setFieldCols,
  snapCols,
  widthToCols,
  type LayoutDraft,
} from "./layout";
import type { Model } from "types/model";
import type { ModelDef } from "types/api";

const draft = (): LayoutDraft => ({
  groups: [
    ["a", "b", "c"],
    ["d", "e"],
  ],
  cols: { a: 12, b: 6, c: 6, d: 12, e: 12 },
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
  it("converts widths to columns of the grid, and back", () => {
    expect(widthToCols(50)).toBe(6);
    expect(widthToCols(33)).toBe(4);
    expect(widthToCols(2)).toBe(1);
    expect(widthToCols(140)).toBe(12);
    expect(colsToWidth(4)).toBe(33);
    expect(colsToWidth(12)).toBe(100);
    expect(snapCols(5.4)).toBe(5);
    expect(setFieldCols(draft(), "a", 20).cols.a).toBe(12);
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
    d = setFieldCols(d, "b", 12);
    d = setFieldCols(d, "a", 4);
    const out = applyLayout(def, {} as Model, d);
    expect(out.groups).toEqual([
      { id: "g1", label: "G1", width: 60, fields: ["e", "a", "b", "c"] },
      { id: "g2", label: "G2", width: 40, fields: ["d"] },
    ]);
    const w = Object.fromEntries(out.fields.map((f) => [f.id, f.width]));
    expect(w).toEqual({
      a: 33,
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
      cols: { a: 12 },
    });
    expect(out.groups).toEqual([
      { id: "g1", type: "panel", label: "M", fields: ["a"] },
    ]);
  });
  it("keeps the width of the fields not resized", () => {
    const def = {
      id: "m",
      fields: [{ id: "a", type: "text", label: "A", width: 35 }],
      groups: [{ id: "g1", fields: ["a"] }],
    } as unknown as ModelDef;
    const out = applyLayout(def, {} as Model, {
      groups: [["a"]],
      cols: { a: widthToCols(35) },
    });
    expect(out.fields[0].width).toBe(35);
  });
  it("gives the whole width to a field alone in its group", () => {
    const model = {
      groups: [{ fields: ["a", "b"] }, { fields: ["pix"] }],
      fieldsH: {
        a: { id: "a", width: 50 },
        b: { id: "b", width: 50 },
        pix: { id: "pix", width: 30 },
      },
    } as unknown as Model;
    expect(layoutFromModel(model).cols).toEqual({ a: 6, b: 6, pix: 12 });
  });

  it("adds, names and removes panels", () => {
    let d = addPanel(draft(), 0, "New panel");
    expect(d.groups).toEqual([["a", "b", "c"], [], ["d", "e"]]);
    expect(d.panels).toEqual([
      { src: 0 },
      { label: "New panel", width: 100 },
      { src: 1 },
    ]);
    d = setPanelLabel(d, 1, "Notes");
    expect(d.panels![1].label).toBe("Notes");
    // - only empty panels are removed
    expect(removePanel(d, 0)).toBe(d);
    expect(removePanel(d, 1).groups).toEqual(draft().groups);
  });
  it("saves the new panels (not the empty ones)", () => {
    const def = {
      id: "m",
      fields: ["a", "b", "c", "d", "e"].map((id) => ({
        id,
        type: "text",
        label: id,
      })),
      groups: [
        { id: "g1", type: "panel", label: "One", fields: ["a", "b", "c"] },
        { id: "g2", type: "panel", label: "Two", fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    let d = addPanel(draft(), 0, "Notes");
    d = addPanel(d, 1, "Empty");
    d = moveField(d, "c", 1);
    const out = applyLayout(def, {} as Model, d);
    expect(out.groups).toEqual([
      { id: "g1", type: "panel", label: "One", fields: ["a", "b"] },
      { type: "panel", width: 100, label: "Notes", fields: ["c"] },
      { id: "g2", type: "panel", label: "Two", fields: ["d", "e"] },
    ]);
  });

  it("moves panels w/ their fields", () => {
    const d = addPanel(draft(), 1, "Notes");
    // - groups: [abc], [de], [] -> last first
    const m = movePanel(d, 2, 0);
    expect(m.groups).toEqual([[], ["a", "b", "c"], ["d", "e"]]);
    expect(m.panels!.map((p) => p.src ?? p.label)).toEqual(["Notes", 0, 1]);
    // - first to the end
    expect(movePanel(draft(), 0, 2).groups).toEqual([
      ["d", "e"],
      ["a", "b", "c"],
    ]);
    // - same place
    const same = draft();
    expect(movePanel(same, 0, 1)).toBe(same);
  });

  it("resizes panels (by columns of the grid)", () => {
    const def = {
      id: "m",
      fields: [],
      groups: [
        { id: "g1", type: "panel", width: 62, fields: ["a", "b", "c"] },
        { id: "g2", type: "panel", width: 38, fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    const d = setPanelWidth(draft(), 0, 6);
    expect(d.panels![0].width).toBe(50);
    const out = applyLayout(def, {} as Model, d);
    expect(out.groups!.map((g) => (g as { width?: number }).width)).toEqual([
      50, 38,
    ]);
  });
});
