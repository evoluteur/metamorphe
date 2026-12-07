/*!
 * @metamorphe/api :: utils/google.ts
 * "Sign in with Google": checks the ID token the browser got from Google
 * (signature w/ Google's public keys, issuer, audience = our client ID,
 * expiry, verified email).
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import { createRemoteJWKSet, jwtVerify } from "jose";

// - Google's public keys (fetched once, then cached and refreshed by jose)
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
const googleKeys = () =>
  (jwks ??= createRemoteJWKSet(
    new URL("https://www.googleapis.com/oauth2/v3/certs"),
  ));

export interface GoogleProfile {
  email: string;
  name: string | null;
}

// - the email and name in a Google ID token; throws if the token is invalid
export async function verifyGoogleToken(
  credential: string,
  clientId: string,
): Promise<GoogleProfile> {
  const { payload } = await jwtVerify(credential, googleKeys(), {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
  });
  if (typeof payload.email !== "string" || payload.email_verified !== true) {
    throw new Error("The Google account has no verified email.");
  }
  return {
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : null,
  };
}

export default { verifyGoogleToken };
