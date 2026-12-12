import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasRole, writeRoleOf } from "../src/roles.ts";

describe("roles", () => {
  it("orders the roles", () => {
    assert.equal(hasRole("designer", "editor"), true);
    assert.equal(hasRole("editor", "designer"), false);
    assert.equal(hasRole(null, "viewer"), false);
  });

  it("needs designer to change the custom views, editor for other records", () => {
    assert.equal(writeRoleOf("view"), "designer");
    assert.equal(writeRoleOf("todo"), "editor");
    assert.equal(writeRoleOf(undefined), "editor");
  });
});
