/*!
 * @metamorphe/api :: source.ts
 * POST :entity/source/fetch: refresh the records of a model from its outside
 * source (ex: "Fetch from GitHub" for the GitHub repos of a user).
 * POST meta/import/url: content of a link (Google Sheet, CSV or JSON), for
 * the import page ({ url } -> { text, format, label }).
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import logger from "./utils/logger.ts";
import { badRequest } from "./utils/errors.ts";
import { CoreError } from "@metamorphe/core/errors";
import { refreshFromSource } from "@metamorphe/core/source-refresh";
import { fetchUrl } from "@metamorphe/core/url-source";

const fail = (res: Response, err: unknown) => {
  if (err instanceof CoreError) {
    return badRequest(res, err.message, err.status);
  }
  logger.logError(err);
  return badRequest(
    res,
    "Error: " + (err instanceof Error ? err.message : String(err)),
    500,
  );
};

export async function readUrl(req: Request, res: Response) {
  logger.logReq("READ URL", req);
  const url = req.body?.url;
  if (typeof url !== "string" || !url.trim()) {
    return badRequest(res, '"url" is required.', 400);
  }
  try {
    return res.json(await fetchUrl(url.trim()));
  } catch (err) {
    return fail(res, err);
  }
}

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

export default { fetchFromSource, readUrl };
