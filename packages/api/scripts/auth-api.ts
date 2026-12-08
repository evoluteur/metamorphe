/*!
 * @metamorphe/api :: auth-api.ts
 * REST end-points to log in and out: auth/login, auth/logout, auth/me
 * (and auth/me/profile, PATCH auth/me: the profile of the user).
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import rateLimit from "express-rate-limit";
import logger from "./utils/logger.ts";
import { badRequest } from "./utils/errors.ts";
import { verifyGoogleToken } from "./utils/google.ts";
import loginLock from "./utils/login-lock.ts";
import auth, {
  authConfig,
  meColumns,
  parseCookies,
  sessionCookie,
  type MeField,
  type MeProfile,
} from "./utils/auth.ts";

// - slow down password guessing (failed logins only)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many failed logins, try again later." },
});

const tooManyFailures = (res: Response, ms: number) => {
  res.setHeader("Retry-After", String(Math.ceil(ms / 1000)));
  return badRequest(res, "Too many failed logins, try again later.", 429);
};

// - POST auth/login { email, password } ("email": the email or the name)
export async function login(req: Request, res: Response) {
  logger.logReq("LOGIN", req);
  const { email, password } = (req.body || {}) as Record<string, unknown>;
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email ||
    !password
  ) {
    return badRequest(res, "Email (or name) and password are required.");
  }
  // - account locked after failed logins (see utils/login-lock.ts): same
  // - answer as the IP limit, the password is not checked
  const lockedMs = loginLock.lockedFor(email);
  if (lockedMs) return tooManyFailures(res, lockedMs);
  try {
    const r = await auth.login(email, password);
    if (!r) {
      const lockMs = loginLock.loginFailed(email);
      if (lockMs) {
        logger.logError(`Login locked for ${lockMs / 60000} min: "${email}".`);
        return tooManyFailures(res, lockMs);
      }
      return badRequest(res, "Invalid login or password.", 401);
    }
    loginLock.loginSucceeded(email);
    res.setHeader("Set-Cookie", sessionCookie(r.token, r.maxAgeSec));
    return res.json({ user: r.user });
  } catch (err) {
    logger.logError(err);
    return badRequest(
      res,
      "Login is not available (users table missing?).",
      500,
    );
  }
}

// - POST auth/google { credential } (the ID token from "Sign in with
// - Google"): logs in the user w/ that email, or creates one (viewer)
export async function googleLogin(req: Request, res: Response) {
  logger.logReq("LOGIN GOOGLE", req);
  const clientId = authConfig().googleClientId;
  if (!clientId) return badRequest(res, "Google login is not enabled.", 404);
  const { credential } = (req.body || {}) as Record<string, unknown>;
  if (typeof credential !== "string" || !credential) {
    return badRequest(res, "The Google credential is required.");
  }
  let profile;
  try {
    profile = await verifyGoogleToken(credential, clientId);
  } catch (err) {
    logger.logError(err);
    return badRequest(res, "Invalid Google login.", 401);
  }
  try {
    const r = await auth.loginWithGoogle(profile);
    if (!r) return badRequest(res, "This user is not active.", 401);
    res.setHeader("Set-Cookie", sessionCookie(r.token, r.maxAgeSec));
    return res.json({ user: r.user });
  } catch (err) {
    logger.logError(err);
    return badRequest(
      res,
      "Login is not available (users table missing?).",
      500,
    );
  }
}

// - POST auth/logout
export async function logout(req: Request, res: Response) {
  logger.logReq("LOGOUT", req);
  const token = parseCookies(req.headers.cookie)[authConfig().cookieName];
  try {
    if (token) await auth.logout(token);
  } catch (err) {
    logger.logError(err);
  }
  res.setHeader("Set-Cookie", sessionCookie("", 0));
  return res.json({ ok: true });
}

// - GET auth/me: the current user (null if not logged in) and role
export function me(req: Request, res: Response) {
  return res.json({
    authEnabled: authConfig().enabled,
    // - for the "Sign in with Google" button (undefined: no Google login)
    googleClientId: authConfig().googleClientId || undefined,
    user: req.user || null,
    role: req.role || null,
  });
}

// - GET auth/me/profile: profile of the user logged in (name, avatar color,
// - profile, links)
export async function getMyProfile(req: Request, res: Response) {
  logger.logReq("GET MY PROFILE", req);
  if (!req.user) return badRequest(res, "Not logged in.", 401);
  try {
    const p = await auth.getProfile(req.user.id);
    if (!p) return badRequest(res, "User not found.", 404);
    return res.json(p);
  } catch (err) {
    logger.logError(err);
    return badRequest(res, "Profile not available.", 500);
  }
}

const isUrl = (v: string) => /^https?:\/\/\S+$/i.test(v);

// - PATCH auth/me { avatarColor, profile, homepage, linkedin, github }
// - (only the fields to change): profile of the user logged in
export async function updateMe(req: Request, res: Response) {
  logger.logReq("UPDATE ME", req);
  if (!req.user) return badRequest(res, "Not logged in.", 401);
  const body = (req.body || {}) as Record<string, unknown>;
  const changes: MeProfile = {};
  // - the name is read-only here (changed by an admin, in Users)
  if ("name" in body) {
    return badRequest(res, "The name can't be changed here.");
  }
  for (const k of Object.keys(meColumns) as MeField[]) {
    if (k === "name" || !(k in body)) continue;
    const v = body[k];
    if (v !== null && typeof v !== "string") {
      return badRequest(res, `Invalid "${k}".`);
    }
    // - empty: no value
    changes[k] = v === null ? null : v.trim() || null;
  }
  const { avatarColor, profile } = changes;
  if (avatarColor && !/^#[0-9a-f]{6}$/i.test(avatarColor)) {
    return badRequest(res, 'Invalid "avatarColor" (ex: "#2563eb").');
  }
  if (profile && profile.length > 10000) {
    return badRequest(res, "The profile is too long.");
  }
  for (const k of ["homepage", "linkedin", "github"] as const) {
    const v = changes[k];
    if (v && (v.length > 300 || !isUrl(v))) {
      return badRequest(res, `Invalid url for "${k}" (ex: https://...).`);
    }
  }
  try {
    const user = await auth.updateProfile(req.user.id, changes);
    if (!user) return badRequest(res, "User not found.", 404);
    return res.json({ user });
  } catch (err) {
    logger.logError(err);
    return badRequest(res, "Profile not saved.", 500);
  }
}

export default {
  login,
  googleLogin,
  logout,
  me,
  getMyProfile,
  updateMe,
  loginLimiter,
};
