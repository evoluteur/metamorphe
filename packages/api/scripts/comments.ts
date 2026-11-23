/*!
 * metamorphe api :: comments.ts
 * Comments on records of any object, in the shared table "evol_comment".
 *
 *   GET    /:entity/:id/comments        comments of the record
 *   POST   /:entity/:id/comments        add a comment { body }
 *   PATCH  /:entity/:id/comments/:cid   edit a comment { body } (author only)
 *   DELETE /:entity/:id/comments/:cid   delete a comment (author or admin)
 *
 * Whoever can see a record can read and write comments on it (visibility is
 * the one of the record). Needs a logged-in user to add a comment (viewers
 * included). The table is created by evolutility-models ("005_create_evol").
 *
 * (c) 2026 Olivier Giulieri
 */

import type { Request, Response } from "express";
import config from "../config.ts";
import { getModel } from "@metamorphe/core/model-manager";
import { db } from "./utils/query.ts";
import { badRequest } from "./utils/errors.ts";
import logger from "./utils/logger.ts";
import { sqlVisibility, viewerOf, type Viewer } from "@metamorphe/core/visibility";
import { sqlNotDeleted } from "@metamorphe/core/soft-delete";
import type { Model } from "@metamorphe/core/types";

const schema = '"' + (config.schema || "metamorphe") + '"';
const T_COMMENT = `${schema}.evol_comment`;
const T_USER = `${schema}.evol_user`;

export const maxCommentLength = 2000;

// #region ----- SQL -------------------------------------------------

// - is the record there (and visible to the viewer)?
export function sqlRecordVisible(m: Model, id: string, viewer?: Viewer) {
  const params: unknown[] = [id];
  let sql = `SELECT t1.${m.pKey} FROM ${m.schemaTable} AS t1 WHERE t1.${m.pKey}=$1`;
  const vis = sqlVisibility(viewer, params);
  if (vis) sql += " AND " + vis;
  const del = sqlNotDeleted(m);
  if (del) sql += " AND " + del;
  return { sql: sql + " LIMIT 1;", params };
}

// - comments of a record, oldest first (w/ the name of their author)
export function sqlGetComments(entity: string, id: string | number) {
  const withAuthors = config.auth?.enabled !== false;
  return {
    sql:
      `SELECT c.id, c.body, c.created_at, c.edited_at, c.created_by, ` +
      (withAuthors ? `coalesce(u.name, u.email)` : `null`) +
      ` AS author FROM ${T_COMMENT} c` +
      (withAuthors ? ` LEFT JOIN ${T_USER} u ON u.id = c.created_by` : "") +
      ` WHERE c.entity=$1 AND c.record_id=$2 ORDER BY c.id;`,
    params: [entity, id],
  };
}

export function sqlAddComment(
  entity: string,
  id: string | number,
  body: string,
  userId: number | null,
) {
  return {
    sql: `INSERT INTO ${T_COMMENT}(entity, record_id, body, created_by) VALUES($1, $2, $3, $4) RETURNING id;`,
    params: [entity, id, body, userId],
  };
}

// - authors can edit their comments (and only them): sets "edited_at"
export function sqlUpdateComment(
  entity: string,
  id: string | number,
  commentId: string | number,
  body: string,
  userId: number | null,
) {
  return {
    sql:
      `UPDATE ${T_COMMENT} SET body=$1, edited_at=timezone('utc', now())` +
      ` WHERE id=$2 AND entity=$3 AND record_id=$4 AND created_by=$5` +
      ` RETURNING id, edited_at;`,
    params: [body, commentId, entity, id, userId],
  };
}

// - authors can delete their comments, admins any
export function sqlDeleteComment(
  entity: string,
  id: string | number,
  commentId: string | number,
  viewer?: Viewer,
) {
  const params: unknown[] = [commentId, entity, id];
  let sql = `DELETE FROM ${T_COMMENT} WHERE id=$1 AND entity=$2 AND record_id=$3`;
  if (viewer && viewer.role !== "admin") {
    params.push(viewer.id);
    sql += " AND created_by=$4";
  }
  return { sql: sql + " RETURNING id;", params };
}

// - comments of deleted records
export function sqlDeleteRecordComments(
  entity: string,
  ids: (string | number)[],
) {
  return {
    sql: `DELETE FROM ${T_COMMENT} WHERE entity=$1 AND record_id = ANY($2::integer[]);`,
    params: [entity, ids.map(Number)],
  };
}
// #endregion

// #region ----- Helpers ---------------------------------------------

// - checks the text of a comment: returns it trimmed, or an error message
export function checkCommentBody(body: unknown): {
  body?: string;
  error?: string;
} {
  if (typeof body !== "string" || !body.trim()) {
    return { error: "The comment can't be empty." };
  }
  const text = body.trim();
  if (text.length > maxCommentLength) {
    return { error: `The comment is too long (${maxCommentLength} characters max).` };
  }
  return { body: text };
}

const isMissingTable = (err: unknown) =>
  (err as { code?: string })?.code === "42P01";

const idOk = (id: string) => /^\d+$/.test(id) && parseInt(id, 10) > 0;

// - the model and the record (if the viewer can see it), or an error answer
async function findRecord(req: Request, res: Response) {
  const entity = req.params.entity as string;
  const id = req.params.id as string;
  const m = getModel(entity);
  if (!m || m.dataSource) {
    badRequest(res, `Unknown object: "${entity}".`, 404);
    return null;
  }
  if (!idOk(id)) {
    badRequest(res, `Invalid id: "${id}".`, 400);
    return null;
  }
  const { sql, params } = sqlRecordVisible(m, id, viewerOf(req));
  const found = await db.conn.oneOrNone(sql, params);
  if (!found) {
    badRequest(res, "Record not found (or not allowed).", 404);
    return null;
  }
  return { entity, id };
}

const fail = (res: Response, err: unknown) => {
  logger.logError(err);
  if (isMissingTable(err)) {
    return badRequest(res, "Comments are not set up (table evol_comment).", 404);
  }
  return badRequest(res, "Database error: " + (err as Error).message, 500);
};

const canEdit = (req: Request, createdBy: number | null) =>
  !!req.user && req.user.id === createdBy;

const canDelete = (req: Request, createdBy: number | null) =>
  req.role === "admin" || (!!req.user && req.user.id === createdBy);
// #endregion

// #region ----- End-points ------------------------------------------

export async function getComments(req: Request, res: Response) {
  logger.logReq("GET COMMENTS", req);
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlGetComments(rec.entity, rec.id);
    const rows = await db.conn.manyOrNone<{ created_by: number | null }>(
      q.sql,
      q.params,
    );
    return res.json(
      rows.map((r) => ({
        ...r,
        can_delete: canDelete(req, r.created_by),
        can_edit: canEdit(req, r.created_by),
      })),
    );
  } catch (err) {
    return fail(res, err);
  }
}

export async function addComment(req: Request, res: Response) {
  logger.logReq("ADD COMMENT", req);
  if (config.auth?.enabled !== false && !req.user) {
    return badRequest(res, "Login required.", 401);
  }
  const check = checkCommentBody(req.body?.body);
  if (check.error) {
    return badRequest(res, check.error, 400);
  }
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlAddComment(rec.entity, rec.id, check.body!, req.user?.id ?? null);
    const { id } = await db.conn.one<{ id: number }>(q.sql, q.params);
    res.status(201);
    return res.json({ id });
  } catch (err) {
    return fail(res, err);
  }
}

export async function updateComment(req: Request, res: Response) {
  logger.logReq("UPDATE COMMENT", req);
  const cid = req.params.cid as string;
  if (!idOk(cid)) {
    return badRequest(res, `Invalid id: "${cid}".`, 400);
  }
  if (!req.user) {
    return badRequest(res, "Login required.", 401);
  }
  const check = checkCommentBody(req.body?.body);
  if (check.error) {
    return badRequest(res, check.error, 400);
  }
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlUpdateComment(rec.entity, rec.id, cid, check.body!, req.user.id);
    const data = await db.conn.oneOrNone<{ id: number }>(q.sql, q.params);
    if (!data) {
      return badRequest(res, "Comment not found (or not yours).", 404);
    }
    return res.json(data);
  } catch (err) {
    return fail(res, err);
  }
}

export async function deleteComment(req: Request, res: Response) {
  logger.logReq("DELETE COMMENT", req);
  const cid = req.params.cid as string;
  if (!idOk(cid)) {
    return badRequest(res, `Invalid id: "${cid}".`, 400);
  }
  try {
    const rec = await findRecord(req, res);
    if (!rec) return;
    const q = sqlDeleteComment(rec.entity, rec.id, cid, viewerOf(req));
    const data = await db.conn.oneOrNone<{ id: number }>(q.sql, q.params);
    if (!data) {
      return badRequest(res, "Comment not found (or not allowed).", 404);
    }
    return res.json(data);
  } catch (err) {
    return fail(res, err);
  }
}

// - when records are deleted: their comments go too (errors ignored: the
// - table may not exist)
export function deleteRecordComments(
  entity: string,
  ids: (string | number)[],
): void {
  if (!ids.length) return;
  const q = sqlDeleteRecordComments(entity, ids);
  db.conn.none(q.sql, q.params).catch((err) => {
    if (!isMissingTable(err)) logger.logError(err);
  });
}
// #endregion

export default {
  getComments,
  addComment,
  updateComment,
  deleteComment,
  deleteRecordComments,
};
