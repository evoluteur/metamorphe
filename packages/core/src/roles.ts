/*!
 * metamorphe core :: roles.ts
 * Roles of the users, from the least to the most allowed:
 * viewer (read), editor (+ edit records), admin (+ edit models, users).
 *
 * (c) 2026 Olivier Giulieri
 */

export const roles = ["viewer", "editor", "admin"] as const;
export type Role = (typeof roles)[number];

// - the role has (at least) the rights of the needed role
export const hasRole = (role: Role | null | undefined, needed: Role) =>
  !!role && roles.indexOf(role) >= roles.indexOf(needed);

export default { roles, hasRole };
