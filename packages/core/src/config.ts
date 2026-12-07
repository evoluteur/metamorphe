/*!
 * @metamorphe/core :: config.ts
 * Settings used by core: the database settings shared w/ "models"
 * (packages/shared/db-config.ts), page sizes, logs and logins.
 *
 * One object for the whole process: the API (packages/api/config.ts) and the
 * MCP server add their own settings to it, and change these ones there.
 *
 * (c) 2026 Olivier Giulieri
 */

import { fileURLToPath } from "url";
import { dbConfig, type DbConfig } from "../../shared/db-config.ts";

export interface CoreConfig extends DbConfig {
  pageSize: number;
  maxPageSize?: number;
  lovSize: number;
  csvSize: number;
  jsonSize: number;
  csvHeader: string;
  logToConsole: boolean;
  logToFile: boolean;
  // - folder of the library of app templates (JSON files)
  templatesDir: string;
  auth: {
    enabled: boolean;
    anonymousRole: "viewer" | "editor" | "designer" | "admin" | null;
    sessionDays: number;
    cookieName?: string;
    cookieSecure?: boolean;
    cookieSameSite?: "Strict" | "Lax" | "None";
    /** OAuth client ID for "Sign in with Google" (null: no Google login) */
    googleClientId?: string | null;
  };
}

export const config: CoreConfig = {
  ...dbConfig,

  pageSize: 50,
  maxPageSize: 1000,
  lovSize: 100,

  csvSize: 1000,
  csvHeader: "id", // possible values: id, label
  jsonSize: 1000,

  logToConsole: true,
  logToFile: false,

  templatesDir: fileURLToPath(
    new URL("../../models/templates/library/", import.meta.url),
  ),

  auth: {
    enabled: true,
    anonymousRole: null,
    sessionDays: 7,
    cookieSecure: process.env.NODE_ENV === "production",
    cookieSameSite: "Strict",
  },
};

// - change settings (ex: from the MCP server), in place: every module sees them
export const configure = (changes: Partial<CoreConfig>): CoreConfig =>
  Object.assign(config, changes);

export default config;
