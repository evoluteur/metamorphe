/*!
 * @metamorphe/api :: tags.ts
 * Tags on records of any object (see core/tags.ts).
 *
 *   GET    /:entity/tags              tags of the object w/ their number of records
 *   GET    /:entity/:id/tags          tags of the record
 *   POST   /:entity/:id/tags          add a tag { name }
 *   DELETE /:entity/:id/tags/:name    remove a tag
 *
 * (c) 2026 Olivier Giulieri
 */

import tags from "@metamorphe/core/tags";
import { coreHandler } from "./utils/handler.ts";

export const getEntityTags = coreHandler(
  "GET TAGS (OBJECT)",
  tags.getEntityTags,
);
export const getTags = coreHandler("GET TAGS", tags.getTags);
export const addTag = coreHandler("ADD TAG", tags.addTag);
export const removeTag = coreHandler("REMOVE TAG", tags.removeTag);

export default { getEntityTags, getTags, addTag, removeTag };
