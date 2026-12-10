import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkEnv, envProblems } from "../src/env.ts";

const ok = { DATABASE_URL: "postgres://u:p@localhost:5432/db" };

describe("environment variables", () => {
  it("needs DATABASE_URL (a postgres url)", () => {
    assert.match(envProblems({}).join(), /DATABASE_URL: is required/);
    assert.match(
      envProblems({ DATABASE_URL: "mysql://x" }).join(),
      /DATABASE_URL: must start w\/ postgres/,
    );
    assert.deepEqual(envProblems(ok), []);
  });

  it("checks the optional ones, empty means not set", () => {
    assert.deepEqual(envProblems({ ...ok, GOOGLE_CLIENT_ID: "" }), []);
    assert.match(
      envProblems({ ...ok, GOOGLE_CLIENT_ID: "GOCSPX-abc" }).join(),
      /client secret/,
    );
    assert.match(envProblems({ ...ok, PORT: "abc" }).join(), /PORT/);
    assert.match(
      envProblems({ ...ok, ANTHROPIC_API_KEY: "abc" }).join(),
      /sk-ant-/,
    );
    assert.match(
      envProblems({ ...ok, METAMORPHE_USER: "bob" }).join(),
      /must be an email/,
    );
  });

  it("lists all the problems at once, and returns the values", () => {
    assert.throws(
      () => checkEnv({ PORT: "0", DB_SCHEMA: "a-b" }),
      (e: Error) =>
        /DATABASE_URL/.test(e.message) &&
        /PORT/.test(e.message) &&
        /DB_SCHEMA/.test(e.message),
    );
    assert.equal(checkEnv({ ...ok, PORT: "2000" }).PORT, 2000);
  });
});
