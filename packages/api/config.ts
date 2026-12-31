/*
  @metamorphe/api :: configuration file
*/

import { fileURLToPath } from "url";
import { config as coreConfig, type CoreConfig } from "@metamorphe/core/config";

// - the settings of core (database, page sizes, logs, logins) w/ the ones of
// - the API: one object, so that core uses the values set here
export interface Config extends CoreConfig {
  apiPath: string;
  apiPort: number | string;
  apiInfo: boolean;
  uploadPath: string;
  uploadMaxSize?: number;
  uploadExtensions?: string[];
  apiDesigner: boolean;
  schemaQueries: boolean;
  rateLimit: number;
  trustProxy: boolean;
  corsOrigins: string[];
  chat: {
    model: string;
    maxTokens: number;
    maxTurns: number;
    maxMessages: number;
  };
}

const config: Config = Object.assign(coreConfig, {
  // - Path to REST API
  apiPath: "/api/v1/",
  apiPort: process.env.PORT || 2000,

  // - Database and optional fields: see ../shared/db-config.ts (in core config)

  // - API discovery
  apiInfo: true,

  // - Chat w/ Claude in the UI (POST /chat). The key is only read from the
  // - environment: ANTHROPIC_API_KEY
  chat: {
    model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
    maxTokens: 4096,
    // - calls to Claude per message (each one can use tools)
    maxTurns: 10,
    // - messages kept in a conversation
    maxMessages: 200,
  },

  // - Pagination and maximum number of rows
  pageSize: 50,
  // - Largest page size a client can ask for (with ?pageSize=)
  maxPageSize: 1000,
  lovSize: 100,

  // - CSV Export
  csvSize: 10000,
  csvHeader: "id", //label', // possible values: id, label

  // - JSON Export (?format=json: all the fields, no pages)
  jsonSize: 10000,

  // - Directory for uploaded files: an absolute path (from the place of this
  // - file), so it is the same wherever the API is started from
  uploadPath: fileURLToPath(new URL("../ui/public/img/", import.meta.url)),
  // - Maximum size of uploaded files (in bytes)
  uploadMaxSize: 2 * 1024 * 1024,
  // - Allowed file extensions for uploads (default list in src/utils/upload.ts)
  // uploadExtensions: [".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf"],

  // - Logs (to file and console)
  logToConsole: true,
  logToFile: false,

  // - Designer
  // - Models are stored in the database (as JSON, in table "evol_model").
  // - Enables editing them through the API "meta/models" (POST, PUT, DELETE),
  // - which can also add tables and columns to the database.
  apiDesigner: true,
  // - Query DB schema for list of tables and columns
  schemaQueries: false,

  // - Rate limiting
  // - Maximum number of requests per IP per 15-minute window (set to 0 to disable)
  // - If behind a reverse proxy, also set trustProxy: true
  rateLimit: 500,
  trustProxy: false,

  // - Web sites allowed to call the API from a browser (the UI's url).
  // - Login cookies are only sent by these sites.
  corsOrigins: ["http://localhost:5173"],

  // - Users and login (tables "evol_user" and "evol_session")
  // - Roles: viewer (read), editor (+ write records), admin (+ edit models).
  // - Create users w/ "npm run user:add -- you@example.com admin".
  auth: {
    enabled: true,
    // - role of visitors who are not logged in: null (login required), or
    // - "viewer" for a public read-only site
    anonymousRole: null,
    // - number of days before having to log in again
    sessionDays: 7,
    // - "Secure" cookies (HTTPS only): set to true in production
    cookieSecure: process.env.NODE_ENV === "production",
    // - "Strict" when the UI and the API are on the same site, "None" (w/
    // - HTTPS) when they are on different sites
    cookieSameSite: "Strict" as const,
    // - "Sign in with Google": the OAuth client ID (Google Cloud console,
    // - "Web application"), or env GOOGLE_CLIENT_ID. null: no Google login.
    // - New users who sign in w/ Google get the role "viewer" (no password).
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  },
});

export default config;
