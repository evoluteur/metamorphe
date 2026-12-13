/*!
 * @metamorphe/core :: model-access.ts
 * Who can see and change an app (a model), from its owner and visibility
 * (columns "created_by" and "visibility" of the table "evol_model"):
 *
 *              | who can see the app       | who changes the visibility
 *   private    | owner, admins             | owner, admins
 *   managed    | owner, designers, admins  | owner, admins
 *   public     | everyone                  | owner, admins
 *
 * New apps are private. The models of the seed (and apps w/o an owner) are
 * public. An app the user can't see is not listed, and its end-points
 * answer "not found". Kept in memory (loaded w/ the models by model-store).
 * Needs config.wVisibility and config.wWhoIs, and the columns in evol_model.
 */

import { hasRole } from "./roles.ts";
import {
  isVisibility,
  withVisibility,
  type Viewer,
  type Visibility,
} from "./visibility.ts";
import type { Model } from "./types.ts";

export interface ModelAccess {
  owner: number | null;
  visibility: Visibility;
}

const publicAccess: ModelAccess = { owner: null, visibility: "public" };
const access = new Map<string, ModelAccess>();
// - the columns exist in evol_model (see model-store: initModels)
let hasColumns = false;

export const setAccessColumns = (on: boolean) => {
  hasColumns = on;
};

export const hasAccessColumns = () => hasColumns;

// - visibility of the apps is on
export const appVisibilityOn = () => hasColumns && withVisibility();

export function setAccess(id: string, owner: unknown, visibility: unknown) {
  access.set(id, {
    owner: typeof owner === "number" ? owner : null,
    visibility: isVisibility(visibility) ? visibility : "public",
  });
}

export const removeAccess = (id: string) => access.delete(id);

export const clearAccess = () => access.clear();

export const accessOf = (id: string): ModelAccess =>
  access.get(id) || publicAccess;

// - owner and visibility sent w/ a model ("_owner", "_visibility"), when on
export const accessProps = (
  id: string,
): { _owner?: number | null; _visibility?: Visibility } => {
  if (!appVisibilityOn()) return {};
  const a = accessOf(id);
  return { _owner: a.owner, _visibility: a.visibility };
};

const isAdmin = (v: Viewer) => v.role === "admin";
const isOwner = (v: Viewer, a: ModelAccess) =>
  v.id !== null && a.owner === v.id;

// - the viewer can see (and use) the app.
// - No viewer (internal calls, tests): yes.
export function canSeeModel(viewer: Viewer | undefined, id: string): boolean {
  if (!appVisibilityOn() || !viewer || isAdmin(viewer)) {
    return true;
  }
  const a = accessOf(id);
  return (
    a.visibility === "public" ||
    isOwner(viewer, a) ||
    (a.visibility === "managed" && hasRole(viewer.role, "designer"))
  );
}

// - the viewer can change the visibility of the app (owner, admins)
export function canChangeVisibility(
  viewer: Viewer | undefined,
  id: string,
): boolean {
  return !viewer || isAdmin(viewer) || isOwner(viewer, accessOf(id));
}

// - only the apps the viewer can see
export const visibleModels = <T extends { id: string }>(
  viewer: Viewer | undefined,
  list: T[],
): T[] => list.filter((m) => canSeeModel(viewer, m.id));

// - ids of the apps the viewer can't see
export const hiddenModelIds = (viewer: Viewer | undefined): string[] =>
  [...access.keys()].filter((id) => !canSeeModel(viewer, id));

// - SQL condition for the tables w/ records of any object (comments,
// - favorites, tags, graphs...: column "entity"): not those of the apps
// - the viewer can't see. null if none hidden. Values go in params.
export function sqlHiddenObjects(
  m: Model,
  viewer: Viewer | undefined,
  params: unknown[],
  alias = "t1",
): string | null {
  if (!m.fields.some((f) => f.column === "entity")) {
    return null;
  }
  const hidden = hiddenModelIds(viewer);
  if (!hidden.length) {
    return null;
  }
  params.push(hidden);
  const a = alias ? alias + "." : "";
  return `${a}"entity" <> ALL($${params.length}::text[])`;
}

export default {
  appVisibilityOn,
  hasAccessColumns,
  setAccessColumns,
  setAccess,
  removeAccess,
  clearAccess,
  accessOf,
  accessProps,
  canSeeModel,
  canChangeVisibility,
  visibleModels,
  hiddenModelIds,
  sqlHiddenObjects,
};
