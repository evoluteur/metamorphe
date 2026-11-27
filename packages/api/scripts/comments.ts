/*!
 * @metamorphe/api :: comments.ts
 * Comments on records of any object (see core/comments.ts).
 *
 *   GET    /:entity/:id/comments        comments of the record
 *   POST   /:entity/:id/comments        add a comment { body }
 *   PATCH  /:entity/:id/comments/:cid   edit a comment { body } (author only)
 *   DELETE /:entity/:id/comments/:cid   delete a comment (author or admin)
 *
 * (c) 2026 Olivier Giulieri
 */

import comments from "@metamorphe/core/comments";
import { coreHandler } from "./utils/handler.ts";

export const getComments = coreHandler("GET COMMENTS", comments.getComments);
export const addComment = coreHandler("ADD COMMENT", comments.addComment, 201);
export const updateComment = coreHandler(
  "UPDATE COMMENT",
  comments.updateComment,
);
export const deleteComment = coreHandler(
  "DELETE COMMENT",
  comments.deleteComment,
);

export default { getComments, addComment, updateComment, deleteComment };
