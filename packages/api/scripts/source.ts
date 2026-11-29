/*!
 * @metamorphe/api :: source.ts
 * POST :entity/source/fetch: refresh the records of a model from its outside
 * source (ex: "Fetch from GitHub" for the GitHub repos of a user).
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import logger from "./utils/logger.ts";
import { badRequest } from "./utils/errors.ts";
import { CoreError } from "@metamorphe/core/errors";
import { refreshFromSource } from "@metamorphe/core/source-refresh";

export async function fetchFromSource(req: Request, res: Response) {
  logger.logReq("FETCH FROM SOURCE", req);
  try {
    const r = await refreshFromSource(
      req.params.entity as string,
      req.user?.id ?? null,
    );
    return res.json(r);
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

export default { fetchFromSource };
