import { describe, it } from "node:test";
import assert from "node:assert/strict";
import config from "../../config.ts";
import "../../../core/test/fixtures/models/index.ts";
import {
  insertVisibility,
  sqlSetVisibility,
  sqlVisibility,
} from "@metamorphe/core/visibility";
import crud from "@metamorphe/core/records";
import { getModel } from "@metamorphe/core/model-manager";

config.wVisibility = true;
config.wWhoIs = true;

const admin = { id: 1, role: "admin" as const };
const editor = { id: 2, role: "editor" as const };
const viewer = { id: 3, role: "viewer" as const };
const visitor = { id: null, role: null };

describe("visibility: who can see", () => {
  it("admins see everything", () => {
    assert.equal(sqlVisibility(admin, []), null);
  });

  it("editors see managed, public and their own records", () => {
    const params: unknown[] = ["x"];
    assert.equal(
      sqlVisibility(editor, params),
      "(t1.visibility<>'private' OR t1.created_by=$2)",
    );
    assert.deepEqual(params, ["x", 2]);
  });

  it("viewers see public and their own records", () => {
    const params: unknown[] = [];
    assert.equal(
      sqlVisibility(viewer, params),
      "(t1.visibility='public' OR t1.created_by=$1)",
    );
  });

  it("visitors (not logged in) see public records only", () => {
    assert.equal(sqlVisibility(visitor, []), "t1.visibility='public'");
  });

  it("no viewer (internal calls): no condition", () => {
    assert.equal(sqlVisibility(undefined, []), null);
  });

  it("can be turned off in the config", () => {
    config.wVisibility = false;
    assert.equal(sqlVisibility(viewer, []), null);
    config.wVisibility = true;
  });
});

describe("visibility: who can change", () => {
  it("editors change managed, public and their own records", () => {
    assert.equal(
      sqlVisibility(editor, [], "t1", true),
      "(t1.visibility<>'private' OR t1.created_by=$1)",
    );
  });

  it("viewers and visitors change nothing", () => {
    assert.equal(sqlVisibility(viewer, [], "t1", true), "false");
    assert.equal(sqlVisibility(visitor, [], "t1", true), "false");
  });

  it("only the owner (or admins) changes the visibility", () => {
    const params: unknown[] = [];
    assert.equal(
      sqlSetVisibility({ visibility: "public" }, editor, params),
      `"visibility"=CASE WHEN t1.created_by=$2 THEN $1 ELSE t1.visibility END`,
    );
    assert.deepEqual(params, ["public", 2]);
    assert.equal(
      sqlSetVisibility({ visibility: "public" }, admin, []),
      `"visibility"=$1`,
    );
  });

  it("ignores invalid values", () => {
    assert.equal(sqlSetVisibility({ visibility: "secret" }, admin, []), null);
    assert.equal(sqlSetVisibility({}, admin, []), null);
  });

  it("new records are private unless told otherwise", () => {
    assert.equal(insertVisibility({}), "private");
    assert.equal(insertVisibility({ visibility: "public" }), "public");
    assert.equal(insertVisibility({ visibility: "oops" }), "private");
  });
});

describe("visibility in queries", () => {
  it("get one: only if the user can see it", () => {
    const q = crud.SQLgetOne("5", getModel("todo")!, viewer)!;
    assert.ok(
      q.sql.includes("AND (t1.visibility='public' OR t1.created_by=$2)"),
    );
    assert.deepEqual(q.sqlParams, ["5", 3]);
  });
});
