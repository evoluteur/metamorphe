import type { Response } from "express";
import { isCoreError } from "@metamorphe/core/errors";
import logger from "./logger.ts";

export function badRequest(res: Response, msg?: string, errorCode = 400) {
  const errorMsg = msg || "Bad request";

  logger.logError(msg);
  res.status(errorCode);
  return res.json({ error: errorMsg });
}

// - answer an error thrown by core: { error } (and { invalids }) w/ its
// - status; other errors are database errors (500)
export function sendError(res: Response, err: unknown) {
  if (isCoreError(err)) {
    logger.logError(err.message);
    res.status(err.status);
    return res.json(
      err.invalids
        ? { error: err.message, invalids: err.invalids }
        : { error: err.message },
    );
  }
  logger.logError(err);
  return badRequest(res, "Database error: " + (err as Error)?.message, 500);
}

export default {
  badRequest,
  sendError,
};
