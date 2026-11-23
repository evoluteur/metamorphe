import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "../../../core/test/fixtures/models/index.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { requiredRole } from "../../scripts/utils/auth.ts";
import { sqlFilters } from "@metamorphe/core/list";
import config from "../../config.ts";
import {
  checkTagName,
  maxTagLength,
  sqlAddTag,
  sqlDeleteRecordTags,
  sqlEntityTags,
  sqlGetTags,
  sqlRemoveTag,
  sqlTagFilter,
  sqlTagRecord,
} from "@metamorphe/core/tags";

const m = getModel("todo")!;

describe("tags SQL", () => {
  it("gets the tags of a record, sorted", () => {
    const q = sqlGetTags("todo", "3");
    assert.match(q.sql, /FROM "[^"]+"\.evol_tag WHERE entity=\$1 AND record_id=\$2 ORDER BY lower\(name\)/);
    assert.deepEqual(q.params, ["todo", "3"]);
  });

  it("adds a tag once (not case sensitive), w/ parameters only", () => {
    const q = sqlAddTag("todo", "3", "x'; DROP TABLE todo; --", 7);
    assert.ok(!q.sql.includes("DROP"));
    assert.match(q.sql, /WHERE NOT EXISTS .* lower\(name\)=lower\(\$3\)/);
    assert.deepEqual(q.params, ["todo", "3", "x'; DROP TABLE todo; --", 7]);
  });

  it("removes a tag", () => {
    const q = sqlRemoveTag("todo", "3", "Work");
    assert.match(q.sql, /^DELETE FROM .*evol_tag WHERE entity=\$1 AND record_id=\$2 AND lower\(name\)=lower\(\$3\);$/);
  });

  it("removes the tags of deleted records", () => {
    assert.deepEqual(sqlDeleteRecordTags("todo", ["3", 4]).params, ["todo", [3, 4]]);
  });

  it("lists the tags of an object w/ their number of records", () => {
    const q = sqlEntityTags(m, { id: 2, role: "viewer" });
    assert.match(q.sql, /count\(\*\)::integer AS count/);
    assert.match(q.sql, /JOIN "[^"]+"\."task" AS t1 ON t1\.id=tg\.record_id/);
    assert.match(q.sql, /GROUP BY lower\(tg\.name\)/);
    assert.equal(q.params[0], "todo");
  });

  it("tagging needs to be able to change the record", () => {
    const q = sqlTagRecord(m, "3", { id: 2, role: "viewer" }, true);
    if (config.wVisibility && config.wWhoIs) {
      assert.match(q.sql, / AND false LIMIT 1;$/);
    }
  });

  it("filters lists by tag", () => {
    const ps: unknown[] = [];
    const w = sqlTagFilter(m, "Work", ps);
    assert.match(w, /^EXISTS \(SELECT 1 FROM .*evol_tag tg WHERE tg\.entity=\$1 AND tg\.record_id=t1\.id AND lower\(tg\.name\)=lower\(\$2\)\)$/);
    assert.deepEqual(ps, ["todo", "Work"]);
    const ps2: unknown[] = [];
    const ws = sqlFilters(m, { _tag: "Work" }, ps2);
    assert.equal(ws.length, 1);
    assert.deepEqual(ps2, ["todo", "Work"]);
  });
});

describe("tags", () => {
  it("are cleaned and checked", () => {
    assert.equal(checkTagName("  big   deal ").name, "big deal");
    assert.ok(checkTagName("").error);
    assert.ok(checkTagName(12).error);
    assert.ok(checkTagName("x".repeat(maxTagLength + 1)).error);
  });

  it("viewers read them, editors change them", () => {
    const p = config.apiPath;
    assert.equal(requiredRole("GET", p + "todo/tags"), "viewer");
    assert.equal(requiredRole("GET", p + "todo/1/tags"), "viewer");
    assert.equal(requiredRole("POST", p + "todo/1/tags"), "editor");
    assert.equal(requiredRole("DELETE", p + "todo/1/tags/work"), "editor");
  });
});
