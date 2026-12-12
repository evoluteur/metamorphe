import {
  addPanel,
  setPanelWidth,
  movePanel,
  removePanel,
  setPanelLabel,
  applyLayout,
  layoutFromModel,
  moveField,
  panelFieldCols,
  prepPanel,
  storedPanel,
  setFieldCols,
  snapCols,
  type LayoutDraft,
} from "./layout";
import type { Model } from "types/model";
import type { ModelDef } from "types/api";

const draft = (): LayoutDraft => ({
  fields: [
    ["a", "b", "c"],
    ["d", "e"],
  ],
  cols: { a: 12, b: 6, c: 6, d: 12, e: 12 },
});

describe("layout", () => {
  it("moves a field in its panel", () => {
    expect(moveField(draft(), "a", 0, 2).fields[0]).toEqual(["b", "a", "c"]);
    expect(moveField(draft(), "c", 0, 0).fields[0]).toEqual(["c", "a", "b"]);
    expect(moveField(draft(), "a", 0).fields[0]).toEqual(["b", "c", "a"]);
  });
  it("moves a field to another panel", () => {
    const d = moveField(draft(), "b", 1, 1);
    expect(d.fields).toEqual([
      ["a", "c"],
      ["d", "b", "e"],
    ]);
  });
  it("snaps widths to columns of the grid", () => {
    expect(snapCols(5.4)).toBe(5);
    expect(snapCols(0)).toBe(1);
    expect(setFieldCols(draft(), "a", 20).cols.a).toBe(12);
  });
  it("applies the layout to the stored model", () => {
    const def = {
      id: "m",
      fields: ["a", "b", "c", "d", "e"].map((id) => ({
        id,
        type: "text",
        label: id,
      })),
      layout: [
        {
          id: "g1",
          label: "G1",
          width: 7,
          fields: ["a", { id: "b", width: 6 }, { id: "c", width: 6 }],
        },
        { id: "g2", label: "G2", width: 5, fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    let d = moveField(draft(), "e", 0, 0);
    d = setFieldCols(d, "b", 12);
    d = setFieldCols(d, "a", 4);
    const out = applyLayout(def, {} as Model, d);
    expect(out.layout).toEqual([
      {
        id: "g1",
        label: "G1",
        width: 7,
        fields: ["e", { id: "a", width: 4 }, "b", { id: "c", width: 6 }],
      },
      { id: "g2", label: "G2", width: 5, fields: ["d"] },
    ]);
    expect(out.fields.every((f) => !("width" in f))).toBe(true);
  });
  it("adds the default panel when the model has no layout", () => {
    const def = {
      id: "m",
      fields: [{ id: "a", type: "text", label: "A" }],
    } as unknown as ModelDef;
    const model = {
      layout: [
        { id: "g1", type: "panel", label: "M", fields: ["a"], widths: {} },
      ],
    } as unknown as Model;
    const out = applyLayout(def, model, {
      fields: [["a"]],
      cols: { a: 12 },
    });
    expect(out.layout).toEqual([
      { id: "g1", type: "panel", label: "M", fields: ["a"] },
    ]);
  });
  it("keeps the width of the fields not resized", () => {
    const def = {
      id: "m",
      fields: [{ id: "a", type: "text", label: "A" }],
      layout: [{ id: "g1", fields: [{ id: "a", width: 4 }] }],
    } as unknown as ModelDef;
    // - alone in its panel: shown on the whole width, its width is kept
    const model = {
      layout: [{ id: "g1", fields: ["a"], widths: { a: 4 } }],
    } as unknown as Model;
    const out = applyLayout(def, model, layoutFromModel(model));
    expect(out.layout).toEqual([{ id: "g1", fields: [{ id: "a", width: 4 }] }]);
  });
  it("gives the whole width to a field alone in its panel", () => {
    const model = {
      layout: [
        { fields: ["a", "b"], widths: { a: 6, b: 6 } },
        { fields: ["pix"], widths: { pix: 4 } },
      ],
    } as unknown as Model;
    expect(layoutFromModel(model).cols).toEqual({ a: 6, b: 6, pix: 12 });
  });
  it("prepares the panels of a model (field ids and widths)", () => {
    const p = prepPanel({ label: "P", fields: ["a", { id: "b", width: 5 }] });
    expect(p).toEqual({ label: "P", fields: ["a", "b"], widths: { b: 5 } });
    expect(storedPanel(p)).toEqual({
      label: "P",
      fields: ["a", { id: "b", width: 5 }],
    });
    expect(panelFieldCols(p, "b")).toBe(5);
    expect(panelFieldCols(p, "a")).toBe(12);
  });

  it("adds, names and removes panels", () => {
    let d = addPanel(draft(), 0, "New panel");
    expect(d.fields).toEqual([["a", "b", "c"], [], ["d", "e"]]);
    expect(d.panels).toEqual([
      { src: 0 },
      { label: "New panel", width: 12 },
      { src: 1 },
    ]);
    d = setPanelLabel(d, 1, "Notes");
    expect(d.panels![1].label).toBe("Notes");
    // - only empty panels are removed
    expect(removePanel(d, 0)).toBe(d);
    expect(removePanel(d, 1).fields).toEqual(draft().fields);
  });
  it("saves the new panels (not the empty ones)", () => {
    const def = {
      id: "m",
      fields: ["a", "b", "c", "d", "e"].map((id) => ({
        id,
        type: "text",
        label: id,
      })),
      layout: [
        { id: "g1", type: "panel", label: "One", fields: ["a", "b", "c"] },
        { id: "g2", type: "panel", label: "Two", fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    let d = addPanel(draft(), 0, "Notes");
    d = addPanel(d, 1, "Empty");
    d = moveField(d, "c", 1);
    const out = applyLayout(def, {} as Model, d);
    // - widths of the draft: b and c on 6 columns
    expect(out.layout).toEqual([
      {
        id: "g1",
        type: "panel",
        label: "One",
        fields: ["a", { id: "b", width: 6 }],
      },
      {
        type: "panel",
        width: 12,
        label: "Notes",
        fields: [{ id: "c", width: 6 }],
      },
      { id: "g2", type: "panel", label: "Two", fields: ["d", "e"] },
    ]);
  });

  it("moves panels w/ their fields", () => {
    const d = addPanel(draft(), 1, "Notes");
    // - panels: [abc], [de], [] -> last first
    const m = movePanel(d, 2, 0);
    expect(m.fields).toEqual([[], ["a", "b", "c"], ["d", "e"]]);
    expect(m.panels!.map((p) => p.src ?? p.label)).toEqual(["Notes", 0, 1]);
    // - first to the end
    expect(movePanel(draft(), 0, 2).fields).toEqual([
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
      layout: [
        { id: "g1", type: "panel", width: 7, fields: ["a", "b", "c"] },
        { id: "g2", type: "panel", width: 5, fields: ["d", "e"] },
      ],
    } as unknown as ModelDef;
    const d = setPanelWidth(draft(), 0, 6);
    expect(d.panels![0].width).toBe(6);
    const out = applyLayout(def, {} as Model, d);
    expect(out.layout!.map((g) => g.width)).toEqual([6, 5]);
  });
});
