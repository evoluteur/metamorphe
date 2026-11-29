import { describe, expect, it } from "vitest";
import { importOrder, parseModels, sameModel } from "./importModels";
import type { ModelDef } from "types/api";

const m = (id: string, objects: string[] = []): ModelDef =>
  ({
    id,
    fields: objects.map((o) => ({ id: o, type: "lov", object: o })),
  }) as unknown as ModelDef;

describe("importModels", () => {
  it("reads one model or a list", () => {
    expect(parseModels('{"id":"a"}').map((x) => x.id)).toEqual(["a"]);
    expect(parseModels('[{"id":"a"},{"id":"b"}]')).toHaveLength(2);
    expect(() => parseModels("[1]")).toThrow();
  });

  it("saves the objects pointed to first", () => {
    expect(
      importOrder([
        m("track", ["album"]),
        m("album", ["artist"]),
        m("artist"),
      ]).map((x) => x.id),
    ).toEqual(["artist", "album", "track"]);
  });

  it("compares models w/o the version, props in any order", () => {
    expect(
      sameModel(
        { id: "a", title: "A", _version: 3 } as ModelDef,
        { title: "A", id: "a" } as ModelDef,
      ),
    ).toBe(true);
    expect(
      sameModel(
        { id: "a", title: "A" } as ModelDef,
        {
          id: "a",
          title: "B",
        } as ModelDef,
      ),
    ).toBe(false);
  });
});
