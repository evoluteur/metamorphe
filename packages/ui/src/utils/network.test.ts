import { buildNetwork, worldModels } from "./network";
import type { Model } from "types/model";

const m = (id: string, extra: Partial<Model> = {}) =>
  ({ id, name: id, namePlural: id + "s", fields: [], ...extra }) as Model;

describe("network", () => {
  const models = [
    m("album", {
      world: "music",
      fields: [
        { id: "artist", label: "Artist", type: "lov", object: "artist" },
      ],
    } as Partial<Model>),
    m("artist", {
      world: "music",
      collections: [
        { id: "albums", title: "Albums", object: "album", fields: [] },
      ],
    }),
    m("todo", { world: "organizer" }),
  ];

  it("keeps the models of a world", () => {
    expect(worldModels(models, "music").map((x) => x.id)).toEqual([
      "album",
      "artist",
    ]);
    expect(worldModels(models, undefined)).toHaveLength(3);
  });

  it("builds nodes and links (lov fields and collections)", () => {
    const n = buildNetwork(worldModels(models, "music"));
    expect(n.nodes.map((x) => x.id)).toEqual(["album", "artist"]);
    expect(n.links).toEqual([
      { source: "album", target: "artist", label: "Artist", kind: "lov" },
      {
        source: "artist",
        target: "album",
        label: "Albums",
        kind: "collection",
      },
    ]);
    expect(n.nodes[0].degree).toBe(2);
  });

  it("ignores links to objects outside the world", () => {
    const n = buildNetwork([models[0]]);
    expect(n.links).toHaveLength(0);
  });
});
