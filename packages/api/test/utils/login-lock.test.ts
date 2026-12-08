import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  lockedFor,
  loginFailed,
  loginSucceeded,
  clearLoginLocks,
  maxFailures,
  firstLockMs,
  maxLockMs,
} from "../../scripts/utils/login-lock.ts";

const min = 60 * 1000;
const fail = (login: string, n: number, now: number) => {
  let lock = 0;
  for (let i = 0; i < n; i++) lock = loginFailed(login, now);
  return lock;
};

describe("login lock", () => {
  beforeEach(clearLoginLocks);

  it("locks after 10 failed logins, for 15 min", () => {
    assert.equal(fail("bob@x.com", maxFailures - 1, 0), 0);
    assert.equal(lockedFor("bob@x.com", 0), 0);
    assert.equal(loginFailed("bob@x.com", 0), firstLockMs);
    assert.equal(lockedFor("bob@x.com", 1 * min), 14 * min);
    assert.equal(lockedFor("bob@x.com", 15 * min), 0);
  });

  it("is by login, case and spaces ignored", () => {
    fail("Bob@X.com ", maxFailures, 0);
    assert.ok(lockedFor("bob@x.com", 0) > 0);
    assert.equal(lockedFor("ann@x.com", 0), 0);
  });

  it("doubles the next locks, up to 24h", () => {
    assert.equal(fail("bob", maxFailures, 0), 15 * min);
    assert.equal(fail("bob", maxFailures, 20 * min), 30 * min);
    assert.equal(fail("bob", maxFailures, 60 * min), 60 * min);
    let t = 200 * min;
    let lock = 0;
    for (let i = 0; i < 10; i++, t += maxLockMs) {
      lock = fail("bob", maxFailures, t);
    }
    assert.equal(lock, maxLockMs);
  });

  it("starts over after a successful login", () => {
    fail("bob", maxFailures - 1, 0);
    loginSucceeded("bob");
    assert.equal(fail("bob", maxFailures - 1, 0), 0);
    assert.equal(lockedFor("bob", 0), 0);
  });

  it("forgets the failures after a day", () => {
    fail("bob", maxFailures - 1, 0);
    assert.equal(loginFailed("bob", 25 * 60 * min), 0);
  });
});
