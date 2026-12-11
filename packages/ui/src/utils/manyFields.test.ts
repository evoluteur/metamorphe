import { describe, expect, it } from "vitest";
import { applyManyFields, manyFieldRows } from "./manyFields";
import type { ModelDef } from "types/api";
import type { Model } from "types/model";

const def = {
  id: "artist",
  name: "artist",
  namePlural: "artists",
  fields: [
    { id: "name", type: "text", label: "Name", inMany: true },
    { id: "bio", type: "textml", label: "Bio" },
  ],
  _version: 3,
} as unknown as ModelDef;

describe("manyFields", () => {
  it("gives a row per field of the model", () => {
    expect(manyFieldRows(def as unknown as Model)).toEqual([
      { id: "name", label: "Name", inMany: true },
      { id: "bio", label: "Bio", inMany: false },
    ]);
  });

  it("changes the labels and inMany of the stored model", () => {
    const m = applyManyFields(def, [
      { id: "name", label: " Artist ", inMany: false },
      { id: "bio", label: "", inMany: true },
    ]);
    expect(m.fields).toEqual([
      { id: "name", type: "text", label: "Artist" },
      { id: "bio", type: "textml", label: "Bio", inMany: true },
    ]);
    expect(m._version).toBe(3);
  });
});
