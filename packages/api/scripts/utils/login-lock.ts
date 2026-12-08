/*!
 * @metamorphe/api :: utils/login-lock.ts
 * Lock of the password login of an account after failed logins (password
 * guessing from many IPs; the IP limit is in auth-api.ts).
 *
 * - 10 failed logins in a row: locked 15 min, then 30 min, 1h... (doubled
 *   at each new lock, up to 24h).
 * - A successful login resets the count. Locks are forgotten after a day
 *   w/o failure.
 * - By the login typed (email or name), whether the account exists or not:
 *   the answer does not tell which logins are accounts.
 * - In memory (one API process): a restart clears the locks.
 * - "Sign in with Google" is not locked.
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

export const maxFailures = 10;
export const firstLockMs = 15 * 60 * 1000;
export const maxLockMs = 24 * 60 * 60 * 1000;
const forgetMs = 24 * 60 * 60 * 1000;
// - max number of logins remembered (oldest dropped first)
const maxEntries = 10000;

interface Entry {
  failures: number;
  // - number of locks so far (the next one is twice longer)
  locks: number;
  lockedUntil: number;
  lastFailure: number;
}

const entries = new Map<string, Entry>();

const keyOf = (login: string) => login.trim().toLowerCase();

const entryOf = (login: string, now: number): Entry | undefined => {
  const k = keyOf(login);
  const e = entries.get(k);
  if (e && now - e.lastFailure > forgetMs && now >= e.lockedUntil) {
    entries.delete(k);
    return undefined;
  }
  return e;
};

// - ms left before the login can be tried again (0: not locked)
export function lockedFor(login: string, now = Date.now()): number {
  const e = entryOf(login, now);
  return e && e.lockedUntil > now ? e.lockedUntil - now : 0;
}

// - a failed login; returns the ms of the lock if it locks the account
export function loginFailed(login: string, now = Date.now()): number {
  const k = keyOf(login);
  const e = entryOf(login, now) || {
    failures: 0,
    locks: 0,
    lockedUntil: 0,
    lastFailure: now,
  };
  e.failures += 1;
  e.lastFailure = now;
  let lockMs = 0;
  if (e.failures >= maxFailures) {
    lockMs = Math.min(firstLockMs * 2 ** e.locks, maxLockMs);
    e.locks += 1;
    e.failures = 0;
    e.lockedUntil = now + lockMs;
  }
  entries.delete(k);
  entries.set(k, e);
  if (entries.size > maxEntries) {
    entries.delete(entries.keys().next().value!);
  }
  return lockMs;
}

// - a successful login: the count (and the next lock time) start over
export function loginSucceeded(login: string): void {
  entries.delete(keyOf(login));
}

// - for the tests
export function clearLoginLocks(): void {
  entries.clear();
}

export default { lockedFor, loginFailed, loginSucceeded };
