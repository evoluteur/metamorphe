/*!
 * @metamorphe/core :: collec-link.ts
 * Link of the rows of a collection to their parent record: the column of
 * the collection has the id of the parent ("album_id"), or a list of ids
 * (lov w/ many values, ex: the actors of a movie: the movies of an actor are
 * the ones w/ its id in "actor_ids").
 */

import { getModel } from "./model-manager.ts";
import { fieldIsArray } from "./dico.ts";
import type { Collection } from "./types.ts";

/** Is the column of the collection a list of ids (lov w/ many values) */
export const collecLinkIsArray = (c: Collection): boolean => {
  const cm = c.object ? getModel(c.object) : null;
  const f = cm?.fields.find((x) => (x.column || x.id) === c.column);
  return !!f && fieldIsArray(f);
};

/** SQL condition: the row (alias) belongs to the parent (parentExpr, ex: "$1"
 *  or "t1.id") */
export const sqlCollecLink = (
  c: Collection,
  alias: string,
  parentExpr: string,
): string =>
  collecLinkIsArray(c)
    ? `${parentExpr} = ANY(${alias}."${c.column}")`
    : `${alias}."${c.column}"=${parentExpr}`;
