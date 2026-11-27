/*!
 * @metamorphe/api :: utils/handler.ts
 * End-point that calls a function of core w/ what it needs from the request
 * (entity, ids, body, user and role), and answers its result as JSON, or
 * its error (CoreError: its status; else a database error).
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import type { Role } from "@metamorphe/core/roles";
import logger from "./logger.ts";
import { sendError } from "./errors.ts";

// - what core gets from a request
export interface CoreArgs {
  entity: string;
  id: string;
  cid?: string;
  name?: string;
  body?: Record<string, unknown>;
  query?: Record<string, unknown>;
  user?: { id: number } | null;
  role?: Role | null;
}

export const coreArgs = (req: Request): CoreArgs => ({
  entity: req.params.entity as string,
  id: req.params.id as string,
  cid: req.params.cid as string | undefined,
  name: req.params.name as string | undefined,
  body: req.body,
  query: req.query,
  user: req.user,
  role: req.role,
});

export const coreHandler =
  (label: string, fn: (args: CoreArgs) => Promise<unknown>, status = 200) =>
  async (req: Request, res: Response) => {
    logger.logReq(label, req);
    try {
      const data = await fn(coreArgs(req));
      res.status(status);
      return res.json(data);
    } catch (err) {
      return sendError(res, err);
    }
  };

export default { coreArgs, coreHandler };
