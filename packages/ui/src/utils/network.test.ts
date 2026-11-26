import {
  buildNetwork,
  buildRecordsNetwork,
  buildTagsNetwork,
  worldModels,
} from "./network";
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

  it("builds record dots linked to their object and related records", () => {
    const ms = worldModels(models, "music");
    const r = buildRecordsNetwork(ms, {
      album: [{ id: 1, artist: { id: 7, name: "Bjork" } }],
      artist: [{ id: 7 }, { id: 8 }],
    });
    expect(r.nodes.map((x) => x.id)).toEqual([
      "album:1",
      "artist:7",
      "artist:8",
    ]);
    expect(r.links.filter((l) => l.kind === "member")).toHaveLength(3);
    expect(r.links.filter((l) => l.kind === "relation")).toEqual([
      {
        source: "album:1",
        target: "artist:7",
        kind: "relation",
        label: "Artist",
      },
    ]);
  });

  it("links the records to their tags", () => {
    const t = buildTagsNetwork([m("a"), m("b")], {
      a: [
        { id: 1, _tags: ["Urgent", "home"] },
        { id: 2, _tags: ["urgent"] },
      ],
      b: [{ id: 5 }],
    });
    expect(t.nodes).toEqual([
      { id: "tag:urgent", label: "Urgent", count: 2 },
      { id: "tag:home", label: "home", count: 1 },
    ]);
    expect(t.links).toContainEqual({ source: "a:2", target: "tag:urgent" });
    expect(t.links).toHaveLength(3);
  });
});
