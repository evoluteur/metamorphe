import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CoreError, isCoreError, notFound } from "../src/errors.ts";

describe("core errors", () => {
  it("have a status and the invalid fields", () => {
    const err = new CoreError("Invalid record", 500, [
      { id: "title", value: "", condition: "required" },
    ]);
    assert.equal(err.status, 500);
    assert.equal(err.invalids?.[0].id, "title");
    assert.ok(isCoreError(err));
    assert.ok(!isCoreError(new Error("x")));
    assert.equal(notFound().status, 404);
  });
});
