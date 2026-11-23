import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "../../../core/test/fixtures/models/index.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { requiredRole } from "../../scripts/utils/auth.ts";
import config from "../../config.ts";
import {
  sqlAddFavorite,
  sqlDeleteRecordFavorites,
  sqlIsFavorite,
  sqlRecordTitle,
  sqlRemoveFavorite,
} from "../../scripts/favorites.ts";

const m = getModel("todo")!;

describe("favorites SQL", () => {
  it("is the record a favorite of the user", () => {
    const q = sqlIsFavorite("todo", "3", 7);
    assert.match(q.sql, /FROM "[^"]+"\.evol_favorite/);
    assert.match(q.sql, /created_by IS NOT DISTINCT FROM \$3/);
    assert.deepEqual(q.params, ["todo", "3", 7]);
  });

  it("adds a favorite once, w/ parameters only", () => {
    const q = sqlAddFavorite("todo", "3", "x'; DROP TABLE todo; --", 7);
    assert.ok(!q.sql.includes("DROP"));
    assert.match(q.sql, /INSERT INTO .*evol_favorite\(entity, record_id, title, created_by\)/);
    assert.match(q.sql, /WHERE NOT EXISTS/);
    assert.deepEqual(q.params, ["todo", "3", "x'; DROP TABLE todo; --", 7]);
  });

  it("removes a favorite of the user only", () => {
    const q = sqlRemoveFavorite("todo", "3", 7);
    assert.match(q.sql, /^DELETE FROM .*evol_favorite WHERE entity=\$1 AND record_id=\$2 AND created_by IS NOT DISTINCT FROM \$3;$/);
  });

  it("removes the favorites of deleted records", () => {
    const q = sqlDeleteRecordFavorites("todo", ["3", 4]);
    assert.deepEqual(q.params, ["todo", [3, 4]]);
  });

  it("gets the record and its title (if visible)", () => {
    const q = sqlRecordTitle(m, "3", { id: 5, role: "viewer" });
    assert.match(q.sql, /t1\."title"::text AS title/);
    if (config.wVisibility && config.wWhoIs) {
      assert.match(q.sql, /visibility='public' OR t1\.created_by=\$2/);
    }
  });

  it("any logged-in user (viewer) can have favorites", () => {
    const p = config.apiPath;
    assert.equal(requiredRole("GET", p + "todo/1/favorite"), "viewer");
    assert.equal(requiredRole("POST", p + "todo/1/favorite"), "viewer");
    assert.equal(requiredRole("DELETE", p + "todo/1/favorite"), "viewer");
  });
});
