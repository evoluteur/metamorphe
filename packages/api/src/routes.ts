/*!
 * @metamorphe/api :: routes.ts
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import express from "express";
import logger from "./utils/logger.ts";
import { uploadOne } from "./utils/upload.ts";
import config from "../config.ts";
import crud from "./crud.ts";
import { getMany } from "./list.ts";
import { lovAdd, lovOne } from "./lov.ts";
import { getStats } from "./stats.ts";
import { getChart } from "./charts.ts";
import { getAPIs, getVersion } from "./info.ts";
import { getOpenAPISpec } from "./openapi.ts";
import designer from "./designer.ts";
import dbTables from "./db-tables.ts";
import templates from "./templates.ts";
import { fetchFromSource, readUrl } from "./source.ts";
import meta from "./meta-records.ts";
import authApi from "./auth-api.ts";
import usersApi from "./users-api.ts";
import comments from "./comments.ts";
import favorites from "./favorites.ts";
import tags from "./tags.ts";
import { chat } from "./chat.ts";
import { massUpdate } from "./mass-update.ts";
import counts from "./counts.ts";
import { authenticate, authorize } from "./utils/auth.ts";
import dbStructure from "./utils/db-structure.ts";

const apiPath = config.apiPath;
const router = express.Router();

logger.startupMessage();

// - Routes with fixed paths ("version", "meta/models"...) must be declared
// - before the generic ":entity" routes, otherwise ":entity" matches them first.

// #region ===== Login ====================================
// - who is calling (session cookie), then is it allowed (role per route,
// - see requiredRole in utils/auth.ts)
router.use(authenticate);
router.use(authorize);
router.post(apiPath + "auth/login", authApi.loginLimiter, authApi.login);
router.post(apiPath + "auth/google", authApi.loginLimiter, authApi.googleLogin);
router.post(apiPath + "auth/logout", authApi.logout);
router.get(apiPath + "auth/me", authApi.me);
router.get(apiPath + "auth/me/profile", authApi.getMyProfile);
router.patch(apiPath + "auth/me", authApi.updateMe);
// - users (admin role)
router.get(apiPath + "auth/users", usersApi.list);
router.post(apiPath + "auth/users", usersApi.create);
router.patch(apiPath + "auth/users/:id", usersApi.update);
router.delete(apiPath + "auth/users/:id", usersApi.remove);
// #endregion

// #region ===== OpenAPI spec ====================================
router.get(apiPath + "openapi.json", getOpenAPISpec);
// #endregion

// #region ===== APIs DISCOVERY ====================================
if (config.apiInfo) {
  router.get(apiPath, getAPIs);
}
// #endregion

// #region ===== Version ====================================
router.get(apiPath + "version", getVersion);
// #endregion

// #region =====DB: query for list of tables and columns ====================================
if (config.schemaQueries) {
  // - all tables (except evol*)
  router.get(apiPath + "db/tables", dbStructure.getTables);
  // - columns of specific table
  router.get(apiPath + "db/:table/columns", dbStructure.getColumns);
}
// #endregion

// #region ===== Models (stored as JSON in table "evol_model") ==========
// - read (used by the UI to get the models)
router.get(apiPath + "meta/schema", designer.getSchema);
router.get(apiPath + "meta/models", designer.getModels);
router.get(apiPath + "meta/models/:id/history", designer.getHistory);
router.get(
  apiPath + "meta/models/:id/history/:version",
  designer.getHistoryVersion,
);
router.get(apiPath + "meta/models/:id", designer.getModel);
// - edit (Designer)
if (config.apiDesigner) {
  router.post(apiPath + "meta/models", designer.createModel);
  router.put(apiPath + "meta/models/:id", designer.updateModel);
  router.put(apiPath + "meta/models/:id/visibility", designer.setVisibility);
  router.delete(apiPath + "meta/models/:id", designer.deleteModel);
  // - tables of the database, and a model for one of them (admins)
  router.get(apiPath + "meta/db/tables", dbTables.getTables);
  router.get(apiPath + "meta/db/tables/:table/model", dbTables.getTableModel);
  // - Setup: library of app templates, create apps from them (admins)
  router.get(apiPath + "meta/templates", templates.getTemplates);
  router.post(apiPath + "meta/templates/install", templates.install);
  // - import page: content of a link (Google Sheet, CSV or JSON)
  router.post(apiPath + "meta/import/url", readUrl);
}
// #endregion

// #region ===== CHAT w/ Claude ====================================
// - before the ":entity" routes ("chat" is not an object)
router.post(apiPath + "chat", chat);
// #endregion

// #region ===== COUNTS of all the objects (page "My Apps") ==========
// - before the ":entity" routes ("counts" is not an object)
router.get(apiPath + "counts", counts.getCounts);
// #endregion

// #region ===== TAGS of an object ====================================
// - before the ":entity/:id" routes ("tags" is not an id)
router.get(apiPath + ":entity/tags", tags.getEntityTags);
// #endregion

// #region ===== Designer objects and fields (records = the models) ======
// - for the models w/ a "dataSource", other models go on to the routes below
router.get(apiPath + ":entity/lov/:field", meta.ifMeta(meta.lov));
router.get(apiPath + ":entity/collec/:collec", meta.ifMeta(meta.getCollection));
router.get(apiPath + ":entity", meta.ifMeta(meta.getMany));
router.get(apiPath + ":entity/details", meta.ifMeta(meta.getSome));
router.get(apiPath + ":entity/:id", meta.ifMeta(meta.getOne));
router.post(apiPath + ":entity", meta.ifMeta(meta.insertOne));
router.patch(apiPath + ":entity/:id", meta.ifMeta(meta.updateOne));
router.put(apiPath + ":entity/:id", meta.ifMeta(meta.updateOne));
router.delete(apiPath + ":entity/:id", meta.ifMeta(meta.deleteOne));
// #endregion

// #region ===== MASS UPDATE ====================================
// - one field of the records matching the filters (query string)
router.post(apiPath + ":entity/massupdate", massUpdate);
// - refresh the records from the outside source of the model (ex: GitHub)
router.post(apiPath + ":entity/source/fetch", fetchFromSource);
// #endregion

// #region ===== GET STATS ====================================
router.get(apiPath + ":entity/stats", getStats);
// #endregion

// #region ===== LIST ====================================
// -  GET MANY -
router.get(apiPath + ":entity", getMany);
// #endregion

// #region ===== CRUD ====================================
// -  GET SOME (several records by id: "details?ids=1,4,7") - before GET ONE
router.get(apiPath + ":entity/details", crud.getSome);
// -  GET ONE   -
router.get(apiPath + ":entity/:id", crud.getOne);
// -  INSERT ONE -
router.post(apiPath + ":entity", crud.insertOne);
// -  INSERT MANY (import of a CSV) -
router.post(apiPath + ":entity/bulk", crud.insertMany);
// -  UPDATE ONE  -
router.patch(apiPath + ":entity/:id", crud.updateOne);
router.put(apiPath + ":entity/:id", crud.updateOne);
router.post(apiPath + ":entity/upload/:id", uploadOne);
// -  DELETE ONE -
router.delete(apiPath + ":entity/:id", crud.deleteX);
// -  SUB-COLLECTIONS  -
router.get(apiPath + ":entity/collec/:collec", crud.getCollectionsOne);
// #endregion

// #region ===== LOV ====================================
router.get(apiPath + ":entity/lov/:field", lovOne);
// - add values (editors; import of a CSV)
router.post(apiPath + ":entity/lov/:field", lovAdd);
//TODO:
// lovUpdate
// #endregion

// #region ===== GET CHARTS ====================================
router.get(apiPath + ":entity/chart/:field", getChart);
// #endregion

// #region ===== COMMENTS ====================================
// - after the routes w/ a fixed 2nd segment (lov, collec, chart, upload)
router.get(apiPath + ":entity/:id/comments", comments.getComments);
router.post(apiPath + ":entity/:id/comments", comments.addComment);
router.patch(apiPath + ":entity/:id/comments/:cid", comments.updateComment);
router.delete(apiPath + ":entity/:id/comments/:cid", comments.deleteComment);
// #endregion

// #region ===== FAVORITES ====================================
// - of the user (any logged-in user, viewers included)
router.get(apiPath + ":entity/:id/favorite", favorites.getFavorite);
router.post(apiPath + ":entity/:id/favorite", favorites.addFavorite);
router.delete(apiPath + ":entity/:id/favorite", favorites.removeFavorite);
// #endregion

// #region ===== TAGS of a record ====================================
// - read: whoever sees the record, add/remove: editors
router.get(apiPath + ":entity/:id/tags", tags.getTags);
router.post(apiPath + ":entity/:id/tags", tags.addTag);
router.delete(apiPath + ":entity/:id/tags/:name", tags.removeTag);
// #endregion

export default router;
