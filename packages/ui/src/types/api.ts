/*
  Evolutility-UI-React :: types/api.ts

  Types for the REST API and the DAO.
  https://github.com/evoluteur/evolutility-ui-react
*/

import type { RecordData, ChartDatum, LovListItem, ModelInput } from "./model";

// - Query parameters accepted by the REST "list" end-point:
//   pagination ("page", "pageSize"), sorting ("order" like "title.asc"),
//   full text search ("search"), and one filter per field ("category=eq.3").
// - number of records and comments of an object (page "My Apps")
export interface ObjectCounts {
  id: string;
  records: number | null;
  comments: number | null;
}

export interface ManyQueryOptions {
  page?: number;
  pageSize?: number;
  order?: string;
  search?: string;
  [fieldId: string]: string | number | undefined;
}

// - Result of a "list" query (records + total number of records)
export interface ManyResult {
  entity: string;
  rows: RecordData[];
  // - number of records returned in this page
  count: number;
  // - number of records matching the filters and search (for the pagination)
  fullCount: number;
  // - number of all the records (only w/ filters or search)
  totalAll?: number;
}

export interface ChartResult {
  data: ChartDatum[];
}

export type StatsData = Record<string, any>;

export interface StatsResult {
  data: StatsData;
}

// - Lists of values (for dropdowns), keyed by field id
export type LovsResult = Record<string, LovListItem[]>;

// - Single entry of a list of values
export interface LovOption {
  id: string | number;
  text?: string;
  name?: string;
  icon?: string;
}

export type OneResult = RecordData;

// - id of a record: a number, or a text (e.g. Designer objects and fields)
export type RecordId = number | string;

// - Model as stored on the server (JSON in table "evol_model"):
//   UI and DB props together, "titleFunction" as a template ("{firstname} {lastname}").
export type ModelDef = Omit<ModelInput, "titleFunction"> & {
  titleFunction?: string | null;
  table?: string;
  pKey?: string;
  // - version of the model (required to save changes)
  _version?: number;
  _updatedAt?: string;
  [prop: string]: unknown;
};

// - Answer to saving a model (or checking it w/ "dryRun")
export interface SaveModelResult {
  model: ModelDef;
  // - SQL run (or to run) to update the database
  sql: string[];
  warnings: string[];
  dryRun: boolean;
}

// - Table of the database (Designer page "Map a table")
export interface DbTable {
  table: string;
  type: "table" | "view";
  readOnly: boolean;
  // - models using this table
  models: string[];
}

// - Model proposed for a table of the database (not saved)
export interface TableModel {
  model: ModelDef;
  warnings: string[];
}

// - Login
export type Role = "viewer" | "editor" | "designer" | "admin";

export interface AuthUser {
  id: number;
  email: string;
  name?: string | null;
  role: Role;
  /** Color of the avatar ("#2563eb"), null: the default one */
  avatarColor?: string | null;
}

// - Profile of the user logged in (Preferences: "auth/me/profile")
export interface MyProfile {
  name?: string | null;
  avatarColor?: string | null;
  profile?: string | null;
  homepage?: string | null;
  linkedin?: string | null;
  github?: string | null;
}

// - Answer of "auth/me": the user (null if not logged in) and the role of
//   the requests (the user's role, or the role given to anonymous visitors)
export interface Session {
  authEnabled: boolean;
  user: AuthUser | null;
  role: Role | null;
  /** OAuth client ID for "Sign in with Google" (none: no Google login) */
  googleClientId?: string;
}

// - User as listed in the Users screen (admin)
export interface UserInfo extends AuthUser {
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

// - Answer to creating or updating a user (password: only when generated)
export interface UserSaveResult {
  user: UserInfo;
  password?: string;
}

export interface ModelVersion {
  version: number;
  savedAt: string;
}

// - Comment on a record (answer of "{entity}/{id}/comments")
export interface RecordComment {
  id: number;
  body: string;
  created_at: string | null;
  /** Set when the author edited the comment */
  edited_at?: string | null;
  created_by: number | null;
  /** Name (or email) of the author */
  author: string | null;
  /** The user can edit it (author only) */
  can_edit?: boolean;
  /** The user can delete it (author or admin) */
  can_delete: boolean;
}

// - Tag of an object w/ its number of records (answer of "{entity}/tags")
export interface EntityTag {
  name: string;
  count: number;
}

// - Chat w/ Claude (POST "chat"): messages in the format of the Claude API
export type ChatBlock =
  | { type: "text"; text: string }
  | {
      type: "tool_use";
      id: string;
      name: string;
      input: Record<string, unknown>;
    }
  | {
      type: "tool_result";
      tool_use_id: string;
      content: string;
      is_error?: boolean;
    };

export interface ChatMessage {
  role: "user" | "assistant";
  content: string | ChatBlock[];
}

// - what the UI sends: the conversation, and the page the user is looking at
export interface ChatRequest {
  messages: ChatMessage[];
  context?: { path: string };
}

// - what Claude asks the UI to do (result of the tools ui_show and ui_form)
export type ChatUiAction =
  | { ui: "show"; path: string }
  | {
      ui: "form";
      object: string;
      id: string | null;
      values: Record<string, unknown>;
    };

// - app template of the Setup page
export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  icon?: string;
  category?: string;
  models: { id: string; title: string; installed: boolean }[];
  sampleRows: number;
  requires: string[];
  installed: boolean;
  /** values asked when the app is created (ex: a GitHub user name) */
  params?: { id: string; label: string; placeholder?: string }[];
  /** where the data comes from (ex: "Repos fetched from GitHub") */
  dataNote?: string;
}

// - result of the creation of apps from templates
export interface TemplateReport {
  template: string;
  models: {
    id: string;
    status: "created" | "exists" | "error";
    rows?: number;
    error?: string;
  }[];
}
