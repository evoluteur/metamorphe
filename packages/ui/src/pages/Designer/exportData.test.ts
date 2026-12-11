import { describe, expect, it } from "vitest";
import { exportData, exportableModels } from "./exportData";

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
});
