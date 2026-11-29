import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hideSecrets } from "../src/logger.ts";

describe("logs w/o secrets", () => {
  it("hides passwords, tokens and keys, at any depth", () => {
    assert.deepEqual(
      hideSecrets({
        email: "a@b.com",
        password: "lovelove",
        user: { newPassword: "x", name: "Ann", apiKey: "k" },
        list: [{ token: "t", id: 1 }],
        resetPassword: true,
      }),
      {
        email: "a@b.com",
        password: "(SECRET)",
        user: { newPassword: "(SECRET)", name: "Ann", apiKey: "(SECRET)" },
        list: [{ token: "(SECRET)", id: 1 }],
        resetPassword: "(SECRET)",
      },
    );
  });
  it("keeps empty values and other types as they are", () => {
    assert.deepEqual(hideSecrets({ password: "" }), { password: "" });
    assert.equal(hideSecrets("text"), "text");
    assert.equal(hideSecrets(null), null);
  });
});
