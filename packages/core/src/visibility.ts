/*!
 * metamorphe api :: utils/visibility.ts
 * Who can see and change a record, from its "visibility" column:
 *
 *              | who can see               | who can change
 *   private    | owner, admins             | owner, admins
 *   managed    | owner, editors, admins    | owner, editors, admins
 *   public     | everyone                  | owner, editors, admins
 *
 * The owner is the user in "created_by". Only the owner and admins can
 * change the visibility. New records are private.
 * Needs config.wVisibility and config.wWhoIs (the tables need the columns).
 *
 * (c) 2026 Olivier Giulieri
 */

import config from "./config.ts";
import type { Role } from "./roles.ts";

export const visibilities = ["private", "managed", "public"] as const;
export type Visibility = (typeof visibilities)[number];
export const defaultVisibility: Visibility = "private";

export const withVisibility = () => !!(config.wVisibility && config.wWhoIs);

export const isVisibility = (v: unknown): v is Visibility =>
  visibilities.includes(v as Visibility);

// - who is asking (from the request: user and role)
export interface Viewer {
  id: number | null;
  role: Role | null;
}

// - from a request (of the API: user and role set at login)
export const viewerOf = (req: {
  user?: { id: number } | null;
  role?: Role | null;
}): Viewer => ({
  id: req.user?.id ?? null,
  role: req.role ?? null,
});

const isAdmin = (v?: Viewer) => v?.role === "admin";
const isEditor = (v?: Viewer) => v?.role === "editor";

// - SQL condition on the records the viewer can see (or change, w/ write),
// - or null when the viewer can see them all. Values go in params.
// - No viewer (internal calls, tests): no condition.
export function sqlVisibility(
  viewer: Viewer | undefined,
  params: unknown[],
  alias = "t1",
  write = false,
): string | null {
  if (!withVisibility() || !viewer || isAdmin(viewer)) {
    return null;
  }
  const a = alias ? alias + "." : "";
  if (isEditor(viewer)) {
    if (viewer.id === null) return `${a}visibility<>'private'`;
    params.push(viewer.id);
    return `(${a}visibility<>'private' OR ${a}created_by=$${params.length})`;
  }
  // - viewers and visitors: can't change records (also refused by role)
  if (write) {
    return "false";
  }
  if (viewer.id === null) {
    return `${a}visibility='public'`;
  }
  params.push(viewer.id);
  return `(${a}visibility='public' OR ${a}created_by=$${params.length})`;
}

// - value of the visibility for a new record
export const insertVisibility = (body: Record<string, unknown> | undefined) =>
  isVisibility(body?.visibility) ? body!.visibility : defaultVisibility;

// - SET clause to change the visibility: only the owner and admins can,
// - for others the value stays the same. null if no (valid) value.
export function sqlSetVisibility(
  body: Record<string, unknown> | undefined,
  viewer: Viewer | undefined,
  params: unknown[],
): string | null {
  if (!withVisibility() || !isVisibility(body?.visibility)) {
    return null;
  }
  params.push(body!.visibility);
  const pv = "$" + params.length;
  if (!viewer || isAdmin(viewer)) {
    return `"visibility"=${pv}`;
  }
  if (viewer.id === null) {
    return null;
  }
  params.push(viewer.id);
  return `"visibility"=CASE WHEN t1.created_by=$${params.length} THEN ${pv} ELSE t1.visibility END`;
}
