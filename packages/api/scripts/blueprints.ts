/*!
 * @metamorphe/api :: blueprints.ts
 * REST end-points of the Setup page: the blueprint library (app templates)
 * and the creation of apps from blueprints (models, tables, sample data).
 * Admins only (enabled by config.apiDesigner).
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import logger from "./utils/logger.ts";
import { badRequest } from "./utils/errors.ts";
import { CoreError } from "@metamorphe/core/errors";
import {
  listBlueprints,
  installBlueprints,
  type BlueprintCopy,
} from "@metamorphe/core/blueprints";

// - copies from the request: { [blueprint id]: { name, newTables } }
const copiesOf = (v: unknown): Record<string, BlueprintCopy> => {
  const out: Record<string, BlueprintCopy> = {};
  if (v && typeof v === "object" && !Array.isArray(v)) {
    Object.entries(v).forEach(([id, c]) => {
      const { name, newTables } = (c || {}) as Record<string, unknown>;
      if (typeof name === "string" && name.trim()) {
        out[id] = { name, newTables: newTables !== false };
      }
    });
  }
  return out;
};

// - GET meta/blueprints
export function getBlueprints(req: Request, res: Response) {
  logger.logReq("GET BLUEPRINTS", req);
  return res.json(listBlueprints());
}

// - POST meta/blueprints/install
//   body: { ids: [...], sampleData: true,
//           copies: { tasks: { name: "Work tasks", newTables: true } } }
//   "copies": blueprints installed (again) as other apps
export async function install(req: Request, res: Response) {
  logger.logReq("INSTALL BLUEPRINTS", req);
  const body = (req.body || {}) as {
    ids?: unknown;
    sampleData?: unknown;
    copies?: unknown;
  };
  const ids = Array.isArray(body.ids)
    ? body.ids.filter((id): id is string => typeof id === "string")
    : [];
  if (!ids.length) {
    return badRequest(res, 'Pick at least one blueprint ("ids").');
  }
  try {
    const reports = await installBlueprints(ids, {
      sampleData: body.sampleData !== false,
      userId: req.user?.id ?? null,
      copies: copiesOf(body.copies),
    });
    return res.json(reports);
  } catch (err) {
    if (err instanceof CoreError) {
      return badRequest(res, err.message, err.status);
    }
    logger.logError(err);
    return badRequest(
      res,
      "Database error: " + (err instanceof Error ? err.message : String(err)),
      500,
    );
  }
}

export default { getBlueprints, install };
