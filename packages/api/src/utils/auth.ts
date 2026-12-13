/*!
 * @metamorphe/api :: utils/auth.ts
 * Users, passwords, sessions, and roles.
 *
 * - Passwords are hashed w/ scrypt (Node's crypto, no dependency).
 * - A session is a random token in an httpOnly cookie. The database keeps
 *   only a hash of it (table "evol_session"), so it can be revoked.
 * - Roles: viewer (read), editor (+ write records), designer (+ edit
 *   models), admin (+ users, admin apps, mass update).
 *
 * The tables are created by @metamorphe/models ("005_create_metamorphe").
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import crypto from "crypto";
import { promisify } from "util";
import type { NextFunction, Request, Response } from "express";
import config from "../../config.ts";
import logger from "./logger.ts";
import { db } from "@metamorphe/core/db";
import { getModel } from "@metamorphe/core/model-manager";
import { canSeeModel } from "@metamorphe/core/model-access";
import { viewerOf } from "@metamorphe/core/visibility";

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_USER = `${schema}.evol_user`;
const T_SESSION = `${schema}.evol_session`;

// - roles (viewer, editor, designer, admin) are in core
import { roles, hasRole, writeRoleOf, type Role } from "@metamorphe/core/roles";
export { roles, hasRole, type Role };
// - users and passwords are in core
import {
  countUsers,
  getDummyHash,
  hashPassword,
  minPasswordLength,
  upsertUser,
  verifyPassword,
  type User,
} from "@metamorphe/core/users";
export {
  countUsers,
  hashPassword,
  minPasswordLength,
  upsertUser,
  verifyPassword,
  type User,
};

declare module "express-serve-static-core" {
  interface Request {
    user?: User | null;
    role?: Role | null; // - role of the request (user's role, or anonymous)
  }
}

export const authConfig = () => ({
  enabled: config.auth?.enabled !== false,
  anonymousRole: (config.auth?.anonymousRole ?? null) as Role | null,
  sessionDays: config.auth?.sessionDays || 7,
  cookieName: config.auth?.cookieName || "evol_session",
  cookieSecure: config.auth?.cookieSecure ?? false,
  cookieSameSite: config.auth?.cookieSameSite || "Strict",
  googleClientId: config.auth?.googleClientId || null,
});

// #region ----- Sessions & cookies ---------------------------

export const newToken = () => crypto.randomBytes(32).toString("base64url");
export const tokenId = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export function parseCookies(header?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  (header || "").split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i > 0) {
      const name = part.slice(0, i).trim();
      try {
        cookies[name] = decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        // - ignore malformed values
      }
    }
  });
  return cookies;
}

export function sessionCookie(token: string, maxAgeSec: number): string {
  const c = authConfig();
  return [
    `${c.cookieName}=${token}`,
    "Path=/",
    "HttpOnly",
    `SameSite=${c.cookieSameSite}`,
    `Max-Age=${maxAgeSec}`,
    c.cookieSecure || c.cookieSameSite === "None" ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ");
}

const userColumns =
  'u.id, u.email, u.name, u.role, u.avatar_color AS "avatarColor"';

export async function findSessionUser(token: string): Promise<User | null> {
  return db.conn.oneOrNone<User>(
    `SELECT ${userColumns} FROM ${T_SESSION} s JOIN ${T_USER} u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > timezone('utc', now()) AND u.active`,
    [tokenId(token)],
  );
}

type LoginResult = { user: User; token: string; maxAgeSec: number };

// - new session for a user (login w/ a password or w/ Google)
async function createSession(user: User): Promise<LoginResult> {
  const token = newToken();
  const maxAgeSec = authConfig().sessionDays * 24 * 3600;
  await db.conn.tx(async (t) => {
    // - clean up old sessions while we're at it
    await t.none(
      `DELETE FROM ${T_SESSION} WHERE expires_at < timezone('utc', now())`,
    );
    await t.none(
      `INSERT INTO ${T_SESSION}(id, user_id, expires_at)
       VALUES($1, $2, timezone('utc', now()) + make_interval(secs => $3))`,
      [tokenId(token), user.id, maxAgeSec],
    );
    await t.none(
      `UPDATE ${T_USER} SET last_login_at = timezone('utc', now()) WHERE id = $1`,
      [user.id],
    );
  });
  const { id, email, name, role, avatarColor } = user;
  return { user: { id, email, name, role, avatarColor }, token, maxAgeSec };
}

// - check login (email or name) & password, create a session; returns null
// - if invalid. Emails and names are unique (an email match comes first).
// - Users w/o a password (created by a Google login) can't log in this way.
export async function login(
  emailOrName: string,
  password: string,
): Promise<LoginResult | null> {
  const rows = await db.conn.manyOrNone<
    User & { password_hash: string | null; active: boolean; by_email: boolean }
  >(
    `SELECT ${userColumns}, u.password_hash, u.active, lower(u.email) = lower($1) AS by_email
     FROM ${T_USER} u WHERE lower(u.email) = lower($1) OR lower(u.name) = lower($1)
     ORDER BY by_email DESC LIMIT 2`,
    [emailOrName.trim()],
  );
  const row = rows[0]?.by_email || rows.length === 1 ? rows[0] : undefined;
  const ok = await verifyPassword(
    password,
    row?.password_hash || (await getDummyHash()),
  );
  if (!row || !row.password_hash || !ok || !row.active) return null;
  return createSession(row);
}

// - login w/ Google (email verified by Google): the user w/ this email, or
// - a new one (role "viewer", no password). null if the user is inactive.
export async function loginWithGoogle(profile: {
  email: string;
  name?: string | null;
}): Promise<LoginResult | null> {
  const email = profile.email.trim();
  let user = await db.conn.oneOrNone<User & { active: boolean }>(
    `SELECT ${userColumns}, u.active FROM ${T_USER} u WHERE lower(u.email) = lower($1)`,
    [email],
  );
  if (user && !user.active) return null;
  if (!user) {
    // - names are unique: no name if another user has it
    const name = profile.name?.trim() || null;
    const taken = name
      ? await db.conn.oneOrNone(
          `SELECT id FROM ${T_USER} WHERE lower(name) = lower($1)`,
          [name],
        )
      : null;
    user = await db.conn.one<User & { active: boolean }>(
      `INSERT INTO ${T_USER} AS u (email, name, role, password_hash)
       VALUES($1, $2, 'viewer', NULL) RETURNING ${userColumns}, u.active`,
      [email, taken ? null : name],
    );
    logger.logSuccess(`New user (Google login): ${email}, viewer`);
  }
  return createSession(user);
}

// - profile and preferences of a user, w/ their column (the user changes
// - their own in Preferences: PATCH auth/me)
export const meColumns = {
  name: "name",
  avatarColor: "avatar_color",
  profile: "profile",
  homepage: "homepage",
  linkedin: "linkedin",
  github: "github",
} as const;
export type MeField = keyof typeof meColumns;
export type MeProfile = Partial<Record<MeField, string | null>>;

// - the profile of a user (GET auth/me/profile)
export async function getProfile(userId: number): Promise<MeProfile | null> {
  const cols = Object.entries(meColumns)
    .map(([k, c]) => `u.${c} AS "${k}"`)
    .join(", ");
  return db.conn.oneOrNone<MeProfile>(
    `SELECT ${cols} FROM ${T_USER} u WHERE u.id = $1 AND u.active`,
    [userId],
  );
}

// - changes the profile of a user (only the fields given); returns the user
export async function updateProfile(
  userId: number,
  changes: MeProfile,
): Promise<User | null> {
  const keys = (Object.keys(changes) as MeField[]).filter(
    (k) => k in meColumns,
  );
  if (!keys.length) {
    return db.conn.oneOrNone<User>(
      `SELECT ${userColumns} FROM ${T_USER} u WHERE u.id = $1 AND u.active`,
      [userId],
    );
  }
  const sets = keys.map((k, i) => `${meColumns[k]} = $${i + 2}`).join(", ");
  return db.conn.oneOrNone<User>(
    `UPDATE ${T_USER} u SET ${sets} WHERE u.id = $1 AND u.active
     RETURNING ${userColumns}`,
    [userId, ...keys.map((k) => changes[k] ?? null)],
  );
}

export async function logout(token: string) {
  await db.conn.none(`DELETE FROM ${T_SESSION} WHERE id = $1`, [
    tokenId(token),
  ]);
}

//#endregion

// #region ----- Roles ----------------------------------------

// - role needed for a request (by method and path)
export function requiredRole(method: string, path: string): Role | null {
  const apiPath = config.apiPath;
  const p = path.startsWith(apiPath) ? path.slice(apiPath.length) : path;
  if (p === "auth/users" || p.startsWith("auth/users/")) return "admin";
  if (p.startsWith("auth/") || p === "version") return null; // - public
  const read = method === "GET" || method === "HEAD";
  // - comments: any logged-in user can add one (and delete their own)
  if (/^[^/]+\/\d+\/comments(\/\d+)?$/.test(p)) return "viewer";
  // - chat: any logged-in user (the tools check the role of each write)
  if (p === "chat") return "viewer";
  // - favorites: of the user, any logged-in user
  if (/^[^/]+\/\d+\/favorite$/.test(p)) return "viewer";
  // - design: tables of the database (to map them), templates
  if (
    p.startsWith("db/") ||
    p.startsWith("meta/db/") ||
    p.startsWith("meta/templates")
  ) {
    return "designer";
  }
  // - Admin section (world "admin", ex: groups of users): admins only
  if (getModel(p.split("/")[0])?.world === "admin") return "admin";
  // - mass update changes many records at once
  if (/^[^/]+\/massupdate$/.test(p)) return "admin";
  // - changes to the models (and sections): designers
  if (p.startsWith("meta/") && !read) return "designer";
  // - Designer objects and fields: changing them changes the models
  if (!read && getModel(p.split("/")[0])?.dataSource) return "designer";
  // - objects whose records change the app (ex: custom views): designers
  return read ? "viewer" : writeRoleOf(p.split("/")[0]);
}

// - who is calling (session cookie), sets req.user and req.role
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const c = authConfig();
  if (!c.enabled) {
    req.user = null;
    req.role = "admin";
    return next();
  }
  try {
    const token = parseCookies(req.headers.cookie)[c.cookieName];
    req.user = token ? await findSessionUser(token) : null;
    req.role = req.user?.role || c.anonymousRole;
    next();
  } catch (err) {
    // - no users/sessions tables yet (new database): not logged in
    if ((err as { code?: string }).code === "42P01") {
      logger.logError(
        'Table evol_session not found: run the SQL script "005_create_evol" from packages/models (npm run codegen).',
      );
      req.user = null;
      req.role = c.anonymousRole;
      return next();
    }
    next(err);
  }
}

// - the object (app) of a request ("todo/12" → "todo"), if any
export function entityOfPath(path: string): string | null {
  const apiPath = config.apiPath;
  const p = path.startsWith(apiPath) ? path.slice(apiPath.length) : path;
  const id = p.split("/")[0];
  return id && getModel(id) ? id : null;
}

// - refuse requests w/o the role needed (401: login needed, 403: not allowed),
// - and the requests to apps the user can't see (404, as if not there)
export function authorize(req: Request, res: Response, next: NextFunction) {
  if (req.method === "OPTIONS") return next();
  const needed = requiredRole(req.method, req.path);
  if (!needed || hasRole(req.role, needed)) {
    const entity = entityOfPath(req.path);
    if (entity && !canSeeModel(viewerOf(req), entity)) {
      return res.status(404).json({ error: `Model not found: "${entity}".` });
    }
    return next();
  }
  if (!req.user) {
    return res.status(401).json({ error: "Login required." });
  }
  return res
    .status(403)
    .json({ error: `Not allowed (${needed} role needed).` });
}
//#endregion

export default {
  hashPassword,
  verifyPassword,
  login,
  loginWithGoogle,
  getProfile,
  updateProfile,
  logout,
  upsertUser,
  countUsers,
  authenticate,
  authorize,
  requiredRole,
  entityOfPath,
  hasRole,
};
