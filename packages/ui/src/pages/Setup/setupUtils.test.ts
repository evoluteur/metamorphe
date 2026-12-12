import { describe, expect, it } from "vitest";
import {
  byCategory,
  copiesToSend,
  extraObjects,
  groupState,
  isPartly,
  missingNames,
  reportLines,
  toggleGroup,
} from "./setupUtils";
import type { TemplateInfo } from "types/api";

const bp = (
  id: string,
  category: string,
  models: [string, boolean][],
  requires: string[] = [],
): TemplateInfo => ({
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

  it("puts the categories in a fixed order, others after", () => {
    const more = [
      bp("tarot", "Spirituality", [["card", false]]),
      bp("misc", "", [["thing", false]]),
      bp("garden", "Garden", [["plant", false]]),
      ...list,
    ];
    expect(byCategory(more).map((g) => g.category)).toEqual([
      "Organizer",
      "Collections",
      "Spirituality",
      "Garden",
      "",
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
          template: "movies",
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

describe("section checkbox", () => {
  const ids = ["a", "b"];
  it("gives the state from the apps picked", () => {
    expect(groupState(ids, [])).toBe("none");
    expect(groupState(ids, ["a", "x"])).toBe("some");
    expect(groupState(ids, ["b", "a"])).toBe("all");
  });
  it("picks all the apps of the section, keeping the others", () => {
    expect(toggleGroup(ids, ["x", "a"])).toEqual(["x", "a", "b"]);
    expect(toggleGroup(ids, ["x"])).toEqual(["x", "a", "b"]);
  });
  it("unpicks them all when all are picked", () => {
    expect(toggleGroup(ids, ["a", "x", "b"])).toEqual(["x"]);
  });
});
