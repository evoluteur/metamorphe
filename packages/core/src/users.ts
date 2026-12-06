/*!
 * @metamorphe/core :: users.ts
 * Users (table "evol_user"): passwords (scrypt), creating and finding users.
 * Sessions and cookies are in the API (packages/api/scripts/utils/auth.ts).
 */

import crypto from "crypto";
import { promisify } from "util";
import config from "./config.ts";
import { db } from "./db.ts";
import type { Role } from "./roles.ts";

const scrypt = promisify(crypto.scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: crypto.ScryptOptions,
) => Promise<Buffer>;

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_USER = `${schema}.evol_user`;
const T_SESSION = `${schema}.evol_session`;

export interface User {
  id: number;
  email: string;
  name?: string | null;
  role: Role;
  /** Color of the avatar ("#2563eb"), null: the default one */
  avatarColor?: string | null;
}

// #region ----- Passwords -----------------------------------

const scryptParams = { N: 16384, r: 8, p: 1 };
const keyLen = 64;

// - "scrypt$N$r$p$salt$hash" (salt and hash in base64)
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, keyLen, scryptParams);
  const { N, r, p } = scryptParams;
  return [
    "scrypt",
    N,
    r,
    p,
    salt.toString("base64"),
    hash.toString("base64"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [algo, N, r, p, salt, hash] = (stored || "").split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(
    password,
    Buffer.from(salt, "base64"),
    expected.length,
    {
      N: Number(N),
      r: Number(r),
      p: Number(p),
    },
  );
  return crypto.timingSafeEqual(actual, expected);
}

// - hash of a password nobody has: checked when the email is unknown, so
// - the answer takes the same time and doesn't tell which emails exist
let dummyHash: Promise<string> | null = null;
export const getDummyHash = () =>
  (dummyHash ??= hashPassword(crypto.randomUUID()));

export const minPasswordLength = 8;
//#endregion

// #region ----- Users ----------------------------------------

// - create a user, or update the password (and role) of an existing one
export async function upsertUser(
  email: string,
  role: Role,
  password: string,
  name?: string,
): Promise<{ id: number; created: boolean }> {
  const hash = await hashPassword(password);
  const existing = await db.conn.oneOrNone<{ id: number }>(
    `SELECT id FROM ${T_USER} WHERE lower(email) = lower($1)`,
    [email],
  );
  // - names are unique (case ignored): they can be used to log in
  if (name?.trim()) {
    const taken = await db.conn.oneOrNone(
      `SELECT id FROM ${T_USER} WHERE lower(name) = lower($1) AND id <> $2`,
      [name.trim(), existing?.id ?? 0],
    );
    if (taken) throw new Error(`A user w/ the name "${name}" already exists.`);
  }
  if (existing) {
    await db.conn.none(
      `UPDATE ${T_USER} SET password_hash = $2, role = $3, name = COALESCE($4, name), active = true,
       updated_at = timezone('utc', now()) WHERE id = $1`,
      [existing.id, hash, role, name ?? null],
    );
    // - sessions w/ the old password end
    await db.conn.none(`DELETE FROM ${T_SESSION} WHERE user_id = $1`, [
      existing.id,
    ]);
    return { id: existing.id, created: false };
  }
  const r = await db.conn.one<{ id: number }>(
    `INSERT INTO ${T_USER}(email, name, role, password_hash) VALUES($1, $2, $3, $4) RETURNING id`,
    [email.trim(), name ?? null, role, hash],
  );
  return { id: r.id, created: true };
}

export async function countUsers(): Promise<number | null> {
  const exists = await db.conn.one<{ t: string | null }>(
    "SELECT to_regclass($1) AS t",
    [T_USER],
  );
  if (!exists.t) return null;
  const r = await db.conn.one<{ n: number }>(
    `SELECT count(*)::integer AS n FROM ${T_USER}`,
  );
  return r.n;
}

// - an active user by email (ex: the user of the MCP server)
export async function findUserByEmail(email: string): Promise<User | null> {
  return db.conn.oneOrNone<User>(
    `SELECT id, email, name, role FROM ${T_USER} WHERE lower(email) = lower($1) AND active`,
    [email.trim()],
  );
}
//#endregion

export default {
  hashPassword,
  verifyPassword,
  upsertUser,
  countUsers,
  findUserByEmail,
};
