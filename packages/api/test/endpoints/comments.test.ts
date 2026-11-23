import { describe, it } from "node:test";
import assert from "node:assert/strict";
import "../../../core/test/fixtures/models/index.ts";
import { getModel } from "@metamorphe/core/model-manager";
import {
  checkCommentBody,
  maxCommentLength,
  sqlAddComment,
  sqlDeleteComment,
  sqlDeleteRecordComments,
  sqlGetComments,
  sqlRecordVisible,
  sqlUpdateComment,
} from "@metamorphe/core/comments";

const m = getModel("todo")!;

describe("comments SQL", () => {
  it("gets the comments of a record w/ their authors, oldest first", () => {
    const q = sqlGetComments("todo", 3);
    assert.match(q.sql, /FROM "[^"]+"\.evol_comment c/);
    assert.match(q.sql, /LEFT JOIN "[^"]+"\.evol_user u/);
    assert.match(q.sql, /WHERE c\.entity=\$1 AND c\.record_id=\$2 ORDER BY c\.id/);
    assert.deepEqual(q.params, ["todo", 3]);
  });

  it("adds a comment w/ parameters only", () => {
    const q = sqlAddComment("todo", 3, "x'; DROP TABLE todo; --", 7);
    assert.ok(!q.sql.includes("DROP"));
    assert.match(q.sql, /VALUES\(\$1, \$2, \$3, \$4\) RETURNING id/);
    assert.deepEqual(q.params, ["todo", 3, "x'; DROP TABLE todo; --", 7]);
  });

  it("lets only the author edit a comment, and flags it as edited", () => {
    const q = sqlUpdateComment("todo", 3, 5, "new text", 2);
    assert.match(q.sql, /SET body=\$1, edited_at=timezone\('utc', now\(\)\)/);
    assert.match(q.sql, /AND created_by=\$5 RETURNING id, edited_at/);
    assert.deepEqual(q.params, ["new text", 5, "todo", 3, 2]);
    assert.ok(!sqlUpdateComment("todo", 3, 5, "x'; DROP TABLE t;--", 2).sql.includes("DROP"));
  });

  it("gets the edit date of the comments", () => {
    assert.match(sqlGetComments("todo", 3).sql, /c\.edited_at/);
  });

  it("lets admins delete any comment, others only their own", () => {
    const admin = sqlDeleteComment("todo", 3, 5, { id: 1, role: "admin" });
    assert.ok(!admin.sql.includes("created_by"));
    assert.deepEqual(admin.params, [5, "todo", 3]);
    const editor = sqlDeleteComment("todo", 3, 5, { id: 2, role: "editor" });
    assert.match(editor.sql, /AND created_by=\$4/);
    assert.deepEqual(editor.params, [5, "todo", 3, 2]);
  });

  it("removes the comments of deleted records", () => {
    const q = sqlDeleteRecordComments("todo", ["1", 2]);
    assert.match(q.sql, /record_id = ANY\(\$2::integer\[\]\)/);
    assert.deepEqual(q.params, ["todo", [1, 2]]);
  });
});

describe("comments follow the visibility of the record", () => {
  it("finds the record w/o condition for admins", () => {
    const q = sqlRecordVisible(m, "3", { id: 1, role: "admin" });
    assert.ok(!q.sql.includes("visibility"));
    assert.deepEqual(q.params, ["3"]);
  });

  it("needs a public (or own) record for viewers and visitors", () => {
    const v = sqlRecordVisible(m, "3", { id: 5, role: "viewer" });
    assert.match(v.sql, /t1\.visibility='public' OR t1\.created_by=\$2/);
    assert.deepEqual(v.params, ["3", 5]);
    const anon = sqlRecordVisible(m, "3", { id: null, role: "viewer" });
    assert.match(anon.sql, /t1\.visibility='public'/);
  });

  it("hides the private records of others from editors", () => {
    const q = sqlRecordVisible(m, "3", { id: 5, role: "editor" });
    assert.match(q.sql, /t1\.visibility<>'private' OR t1\.created_by=\$2/);
  });
});

describe("comment text", () => {
  it("trims it", () => {
    assert.deepEqual(checkCommentBody("  hi  "), { body: "hi" });
  });
  it("refuses empty and non-text", () => {
    assert.ok(checkCommentBody("   ").error);
    assert.ok(checkCommentBody(undefined).error);
    assert.ok(checkCommentBody(12).error);
  });
  it("refuses long texts", () => {
    assert.ok(checkCommentBody("a".repeat(maxCommentLength + 1)).error);
    assert.equal(checkCommentBody("a".repeat(maxCommentLength)).error, undefined);
  });
});
