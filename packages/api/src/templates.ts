/*!
 * @metamorphe/api :: templates.ts
 * REST end-points of the Setup page: the library of app templates
 * and the creation of apps from templates (models, tables, sample data).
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
  listTemplates,
  installTemplates,
  type TemplateCopy,
} from "@metamorphe/core/templates";

// - copies from the request: { [template id]: { name, newTables } }
const copiesOf = (v: unknown): Record<string, TemplateCopy> => {
  const out: Record<string, TemplateCopy> = {};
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

// - values asked for the templates: { [template id]: { [param]: value } }
const paramsOf = (v: unknown): Record<string, Record<string, string>> => {
  const out: Record<string, Record<string, string>> = {};
  if (v && typeof v === "object" && !Array.isArray(v)) {
    Object.entries(v).forEach(([id, ps]) => {
      if (ps && typeof ps === "object" && !Array.isArray(ps)) {
        out[id] = Object.fromEntries(
          Object.entries(ps).filter(
            (e): e is [string, string] => typeof e[1] === "string",
          ),
        );
      }
    });
  }
  return out;
};

// - GET meta/templates
export function getTemplates(req: Request, res: Response) {
  logger.logReq("GET TEMPLATES", req);
  return res.json(listTemplates());
}

// - POST meta/templates/install
//   body: { ids: [...], sampleData: true,
//           copies: { tasks: { name: "Work tasks", newTables: true } } }
//   "copies": templates installed (again) as other apps
//   "params": values asked for templates, ex: { github: { user: "octocat" } }
export async function install(req: Request, res: Response) {
  logger.logReq("INSTALL TEMPLATES", req);
  const body = (req.body || {}) as {
    ids?: unknown;
    sampleData?: unknown;
    copies?: unknown;
    params?: unknown;
  };
  const ids = Array.isArray(body.ids)
    ? body.ids.filter((id): id is string => typeof id === "string")
    : [];
  if (!ids.length) {
    return badRequest(res, 'Pick at least one template ("ids").');
  }
  try {
    const reports = await installTemplates(ids, {
      sampleData: body.sampleData !== false,
      userId: req.user?.id ?? null,
      copies: copiesOf(body.copies),
      params: paramsOf(body.params),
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

export default { getTemplates, install };
