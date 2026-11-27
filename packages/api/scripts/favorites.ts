/*!
 * @metamorphe/api :: favorites.ts
 * Favorites of the user (see core/favorites.ts).
 *
 *   GET    /:entity/:id/favorite   is the record a favorite of the user?
 *   POST   /:entity/:id/favorite   add it to the favorites of the user
 *   DELETE /:entity/:id/favorite   remove it
 *
 * (c) 2026 Olivier Giulieri
 */

import favorites from "@metamorphe/core/favorites";
import { coreHandler } from "./utils/handler.ts";

export const getFavorite = coreHandler("GET FAVORITE", favorites.getFavorite);
export const addFavorite = coreHandler("ADD FAVORITE", favorites.addFavorite);
export const removeFavorite = coreHandler(
  "REMOVE FAVORITE",
  favorites.removeFavorite,
);

export default { getFavorite, addFavorite, removeFavorite };
