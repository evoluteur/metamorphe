import { describe, it } from "node:test";
import assert from "node:assert/strict";
import config, { configure } from "../src/config.ts";
import { dbConfig } from "../../shared/db-config.ts";

describe("core config", () => {
  it("has the database settings shared w/ models", () => {
    assert.equal(config.schema, dbConfig.schema);
    assert.equal(config.connectionString, dbConfig.connectionString);
  });
  it("is changed in place", () => {
    const before = config.pageSize;
    assert.equal(configure({ pageSize: 20 }), config);
    assert.equal(config.pageSize, 20);
    configure({ pageSize: before });
  });
});
