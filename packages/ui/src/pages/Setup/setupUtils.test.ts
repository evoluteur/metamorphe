import { describe, expect, it } from "vitest";
import {
  byCategory,
  copiesToSend,
  extraObjects,
  isPartly,
  missingNames,
  reportLines,
} from "./setupUtils";
import type { BlueprintInfo } from "types/api";

const bp = (
  id: string,
  category: string,
  models: [string, boolean][],
  requires: string[] = [],
): BlueprintInfo => ({
  id,
  name: id,
  description: "",
  category,
  models: models.map(([mid, installed]) => ({
    id: mid,
    title: mid,
    installed,
  })),
  sampleRows: 0,
  requires,
  installed: models.every(([, i]) => i),
});

const list = [
  bp("tasks", "Organizer", [["todo", false]]),
  bp("movies", "Collections", [
    ["actor", true],
    ["movie", false],
  ]),
  bp("contacts", "Organizer", [["contact", true]]),
  bp("roles", "Collections", [["role", false]], ["actor", "studio"]),
];

describe("setupUtils", () => {
  it("groups by category", () => {
    expect(
      byCategory(list).map((g) => [g.category, g.items.map((b) => b.id)]),
    ).toEqual([
      ["Organizer", ["tasks", "contacts"]],
      ["Collections", ["movies", "roles"]],
    ]);
  });

  it("knows partly installed apps", () => {
    expect(list.map(isPartly)).toEqual([false, true, false, false]);
  });

  it("lists the objects of other apps", () => {
    expect(extraObjects(["roles"], list)).toEqual(["actor", "studio"]);
    expect(extraObjects(["roles", "movies"], list)).toEqual(["studio"]);
  });

  it("lists the results", () => {
    expect(
      reportLines([
        {
          blueprint: "movies",
          models: [
            { id: "actor", status: "exists" },
            { id: "movie", status: "created", rows: 3 },
            { id: "x", status: "error", error: "bad" },
          ],
        },
      ]).map((l) => l.type),
    ).toEqual(["info", "success", "danger"]);
  });

  it("needs a name for apps installed again", () => {
    expect(missingNames(["tasks", "contacts"], list, {})).toBe("contacts");
    expect(
      missingNames(["contacts"], list, {
        contacts: { name: "Clients", newTables: true },
      }),
    ).toBe("");
    expect(missingNames(["movies"], list, {})).toBe("movies");
  });

  it("sends the copies w/ a name", () => {
    expect(
      copiesToSend(["tasks", "contacts"], {
        tasks: { name: "  ", newTables: true },
        contacts: { name: " Clients ", newTables: false },
        movies: { name: "Films", newTables: true },
      }),
    ).toEqual({ contacts: { name: "Clients", newTables: false } });
  });
});
