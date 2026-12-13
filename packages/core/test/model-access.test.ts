import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import config from "../src/config.ts";
import "./fixtures/models/index.ts";
import {
  canChangeVisibility,
  canSeeModel,
  clearAccess,
  hiddenModelIds,
  setAccess,
  setAccessColumns,
  sqlHiddenObjects,
  visibleModels,
} from "../src/model-access.ts";
import type { Model } from "../src/types.ts";

config.wVisibility = true;
config.wWhoIs = true;

const admin = { id: 1, role: "admin" as const };
const designer = { id: 2, role: "designer" as const };
const owner = { id: 3, role: "designer" as const };
const viewer = { id: 4, role: "viewer" as const };
const visitor = { id: null, role: null };

const withEntity = {
  id: "comment",
  fields: [{ id: "entity", column: "entity", type: "text" }],
} as unknown as Model;
const noEntity = {
  id: "todo",
  fields: [{ id: "title", column: "title", type: "text" }],
} as unknown as Model;

beforeEach(() => {
  setAccessColumns(true);
  clearAccess();
  setAccess("mine", 3, "private");
  setAccess("team", 3, "managed");
  setAccess("all", 3, "public");
  setAccess("seed", null, "public");
});

describe("apps: who can see", () => {
  it("admins see every app", () => {
    ["mine", "team", "all"].forEach((id) =>
      assert.equal(canSeeModel(admin, id), true),
    );
  });

  it("the owner sees their apps", () => {
    assert.equal(canSeeModel(owner, "mine"), true);
    assert.equal(canSeeModel(owner, "team"), true);
  });

  it("designers see managed and public apps, not private ones", () => {
    assert.equal(canSeeModel(designer, "mine"), false);
    assert.equal(canSeeModel(designer, "team"), true);
    assert.equal(canSeeModel(designer, "all"), true);
  });

  it("viewers and visitors see public apps only", () => {
    assert.equal(canSeeModel(viewer, "team"), false);
    assert.equal(canSeeModel(viewer, "all"), true);
    assert.equal(canSeeModel(visitor, "mine"), false);
    assert.equal(canSeeModel(visitor, "seed"), true);
  });

  it("apps w/o access info are public", () => {
    assert.equal(canSeeModel(viewer, "unknown"), true);
  });

  it("no viewer (internal calls): every app", () => {
    assert.equal(canSeeModel(undefined, "mine"), true);
  });

  it("off w/o the columns, or w/o visibility in the config", () => {
    setAccessColumns(false);
    assert.equal(canSeeModel(viewer, "mine"), true);
    setAccessColumns(true);
    config.wVisibility = false;
    assert.equal(canSeeModel(viewer, "mine"), true);
    config.wVisibility = true;
  });

  it("lists only the apps the viewer can see", () => {
    const list = ["mine", "team", "all", "seed"].map((id) => ({ id }));
    assert.deepEqual(
      visibleModels(designer, list).map((m) => m.id),
      ["team", "all", "seed"],
    );
    assert.deepEqual(hiddenModelIds(viewer), ["mine", "team"]);
  });
});

describe("apps: who changes the visibility", () => {
  it("the owner and admins", () => {
    assert.equal(canChangeVisibility(owner, "team"), true);
    assert.equal(canChangeVisibility(admin, "team"), true);
  });

  it("not other designers", () => {
    assert.equal(canChangeVisibility(designer, "team"), false);
    assert.equal(canChangeVisibility(designer, "all"), false);
  });
});

describe("apps: records of any object (comments, tags...)", () => {
  it("leaves out those of the hidden apps", () => {
    const params: unknown[] = ["x"];
    assert.equal(
      sqlHiddenObjects(withEntity, viewer, params),
      `t1."entity" <> ALL($2::text[])`,
    );
    assert.deepEqual(params, ["x", ["mine", "team"]]);
  });

  it("no condition when nothing is hidden, or w/o an entity column", () => {
    assert.equal(sqlHiddenObjects(withEntity, admin, []), null);
    assert.equal(sqlHiddenObjects(noEntity, viewer, []), null);
  });
});
