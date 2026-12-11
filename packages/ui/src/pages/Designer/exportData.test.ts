import { describe, expect, it } from "vitest";
import { exportData, exportGroups, exportableModels } from "./exportData";
import type { ModelDef } from "types/api";

describe("exportData", () => {
  it("leaves out the models of the Designer", () => {
    const models = [
      { id: "todo" },
      { id: "evol_model", dataSource: "models" },
      { id: "contact" },
    ];
    expect(exportableModels(models).map((m) => m.id)).toEqual([
      "contact",
      "todo",
    ]);
  });

  it("gets the records of each object, w/ the errors", async () => {
    const r = await exportData(["a", "b", "c"], async (id) => {
      if (id === "b") throw new Error("nope");
      return id === "a" ? [{ id: 1 }, { id: 2 }] : [];
    });
    expect(r.data).toEqual({ a: [{ id: 1 }, { id: 2 }], c: [] });
    expect(r.nbRecords).toBe(2);
    expect(r.errors).toEqual([{ id: "b", message: "nope" }]);
  });

  it("groups the models by section, w/o a section last", () => {
    const defs = [
      { id: "todo", title: "To-Do", world: "organizer" },
      { id: "album", title: "Albums", world: "music" },
      { id: "x", label: "Misc" },
      { id: "evol_model", dataSource: "models", world: "designer" },
      { id: "artist", title: "Artists", world: "music", icon: "a.svg" },
    ] as unknown as ModelDef[];
    expect(exportGroups(defs)).toEqual([
      {
        world: "music",
        items: [
          { id: "album", text: "Albums", icon: undefined },
          { id: "artist", text: "Artists", icon: "a.svg" },
        ],
      },
      {
        world: "organizer",
        items: [{ id: "todo", text: "To-Do", icon: undefined }],
      },
      { world: "", items: [{ id: "x", text: "Misc", icon: undefined }] },
    ]);
  });
});
