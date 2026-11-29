/*!
 * @metamorphe/core :: roles.ts
 * Roles of the users, from the least to the most allowed:
 * viewer (read), editor (+ edit records), designer (+ edit models: Designer,
 * templates, imports), admin (+ users, admin apps, mass update).
 */

export const roles = ["viewer", "editor", "designer", "admin"] as const;
export type Role = (typeof roles)[number];

// - the role has (at least) the rights of the needed role
export const hasRole = (role: Role | null | undefined, needed: Role) =>
  !!role && roles.indexOf(role) >= roles.indexOf(needed);

export default { roles, hasRole };
