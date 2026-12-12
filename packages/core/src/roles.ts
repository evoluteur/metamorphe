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

// - objects whose records change the app (custom views run as code in the
//   app): changing their records needs the designer role, not editor
export const designerObjects = new Set(["view"]);

// - role needed to change the records of an object
export const writeRoleOf = (entity: string | undefined): Role =>
  entity && designerObjects.has(entity) ? "designer" : "editor";

export default { roles, hasRole, designerObjects, writeRoleOf };
