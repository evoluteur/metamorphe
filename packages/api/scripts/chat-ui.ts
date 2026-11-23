/*!
 * metamorphe api :: chat-ui.ts
 * The chat w/ Claude and the UI beside it:
 * - context: the page the user is looking at (sent by the UI w/ each message)
 * - UI tools: Claude opens a view (ui_show) or a form filled in for the user
 *   to review and save (ui_form). The server checks them and answers
 *   { ui: ... }; the UI does it when it gets the answer.
 * Only in the chat of the UI (not the MCP server: no UI there).
 *
 * (c) 2026 Olivier Giulieri
 */

import type Anthropic from "@anthropic-ai/sdk";
import { getModel } from "@metamorphe/core/model-manager";
import records from "@metamorphe/core/records";
import sqls from "@metamorphe/core/sql-select";
import { CoreError } from "@metamorphe/core/errors";
import { hasRole } from "@metamorphe/core/roles";
import type { Ctx } from "@metamorphe/core/tools";
import type { Model } from "@metamorphe/core/types";

// - path of the views in the UI
export const uiPath = "/demos";

const manyViews = ["list", "cards", "charts", "stats"];
const oneViews = ["browse", "edit"];
// - query parameters of a list which are not field filters
const listParams = ["order", "search", "page"];

// #region ----- Context (page of the user) ------------------------------

export interface ChatContext {
  // - path of the page, w/ its query string ("/demos/todo/list?complete=0")
  path?: string;
}

/** The page the user is looking at, for the system prompt (null: none) */
export function describeContext(context: unknown): string | null {
  const path = (context as ChatContext)?.path;
  if (typeof path !== "string" || !path.startsWith(uiPath + "/")) {
    return null;
  }
  const [pathname, search = ""] = path.slice(0, 500).split("?");
  const [entity, view, id] = pathname.slice(uiPath.length + 1).split("/");
  const m = getModel(entity);
  if (!m || m.dataSource) return null;
  let text = `the ${view || "list"} view of ${m.id} (${m.label || m.title})`;
  if (id && id !== "0" && oneViews.includes(view)) {
    text += `, record id ${id}`;
  } else if (id === "0") {
    text += ", a new record";
  }
  const query = new URLSearchParams(search);
  const parts: string[] = [];
  query.forEach((v, k) => {
    if (k === "search") parts.push(`search "${v}"`);
    else if (m.fieldsH?.[k]) parts.push(`${k}=${v}`);
  });
  if (parts.length) text += ` (${parts.join(", ")})`;
  return `${text}. URL: ${path.slice(0, 500)}`;
}
// #endregion

// #region ----- UI tools -----------------------------------------------

export const uiTools: Anthropic.Tool[] = [
  {
    name: "ui_show",
    description:
      "Show something in the app beside the chat: a list (w/ filters, search, sort), cards, charts, stats, or one record (browse or edit). Use it when showing beats telling (ex: \"show my late to-dos\").",
    input_schema: {
      type: "object",
      properties: {
        object: { type: "string", description: 'Id of the object (ex: "todo")' },
        view: {
          type: "string",
          enum: [...manyViews, ...oneViews],
          description: "View (default: list). browse and edit need an id",
        },
        id: {
          type: ["string", "number"],
          description: "Id of the record (browse, edit)",
        },
        filters: {
          type: "object",
          additionalProperties: { type: "string" },
          description: 'Filters of a list, as in records_list (ex: { "complete": "0" })',
        },
        search: { type: "string", description: "Text to search (list, cards)" },
        order: {
          type: "string",
          description: 'Sort of a list: "{fieldId}.asc" or "{fieldId}.desc"',
        },
      },
      required: ["object"],
    },
  },
  {
    name: "ui_form",
    description:
      "To create or change ONE record: opens its form in the app, filled in w/ the values (new record w/o id). The user reviews and saves it there: nothing is saved by this tool, and no confirm is needed. Values by field id (lov fields: the id of the value).",
    input_schema: {
      type: "object",
      properties: {
        object: { type: "string", description: 'Id of the object (ex: "todo")' },
        id: {
          type: ["string", "number"],
          description: "Id of the record to change (none: a new record)",
        },
        values: {
          type: "object",
          description: "Values by field id (only the ones to set or change)",
        },
      },
      required: ["object", "values"],
    },
  },
];

export const isUiTool = (name: string) => uiTools.some((t) => t.name === name);

const modelOf = (id: unknown): Model => {
  const m = getModel(String(id));
  if (!m || m.dataSource) {
    throw new CoreError(`Unknown object: "${id}". See models_list.`, 404);
  }
  return m;
};

// - the record must exist and be visible to the user
const checkRecord = async (ctx: Ctx, m: Model, id: string) => {
  const r = await records.getOne({
    entity: m.id,
    id,
    shallow: true,
    user: ctx.user,
    role: ctx.role,
  });
  if (!r) throw new CoreError("Record not found (or not allowed).", 404);
};

async function show(ctx: Ctx, a: Record<string, unknown>) {
  const m = modelOf(a.object);
  const view = String(a.view || "list");
  if (![...manyViews, ...oneViews].includes(view)) {
    throw new CoreError(`Unknown view: "${view}".`, 400);
  }
  let path = `${uiPath}/${m.id}/${view}`;
  if (oneViews.includes(view)) {
    if (a.id == null || a.id === "") {
      throw new CoreError(`The ${view} view needs the id of a record.`, 400);
    }
    if (view === "edit" && !hasRole(ctx.role, "editor")) {
      throw new CoreError("Not allowed (editor role needed).", 403);
    }
    await checkRecord(ctx, m, String(a.id));
    path += "/" + encodeURIComponent(String(a.id));
  } else {
    const query = new URLSearchParams();
    const filters = (a.filters || {}) as Record<string, unknown>;
    Object.entries(filters).forEach(([k, v]) => {
      if (!m.fieldsH?.[k] || listParams.includes(k)) {
        throw new CoreError(`Unknown field: "${k}". See model_describe.`, 400);
      }
      query.set(k, String(v));
    });
    if (a.search) query.set("search", String(a.search));
    if (a.order) {
      const [fid] = String(a.order).split(".");
      if (!m.fieldsH?.[fid]) {
        throw new CoreError(`Unknown field: "${fid}". See model_describe.`, 400);
      }
      query.set("order", String(a.order));
    }
    const qs = query.toString();
    if (qs) path += "?" + qs;
  }
  return { ui: "show", path, next: "It is shown in the app. Say it in a few words." };
}

async function form(ctx: Ctx, a: Record<string, unknown>) {
  if (!hasRole(ctx.role, "editor")) {
    throw new CoreError("Not allowed (editor role needed).", 403);
  }
  const m = modelOf(a.object);
  const values = (a.values || {}) as Record<string, unknown>;
  Object.keys(values).forEach((k) => {
    if (!m.fieldsH?.[k]) {
      throw new CoreError(`Unknown field: "${k}". See model_describe.`, 400);
    }
  });
  const isNew = a.id == null || a.id === "" || String(a.id) === "0";
  // - only the values given (the user fills in the missing ones in the form)
  const q = sqls.namedValues(m, values, "update", ctx.user?.id ?? null);
  if (q.invalids) {
    throw new CoreError("Invalid record", 400, q.invalids);
  }
  const id = isNew ? null : String(a.id);
  if (id) await checkRecord(ctx, m, id);
  return {
    ui: "form",
    object: m.id,
    id,
    values,
    next: "The form is open w/ these values. Nothing is saved: tell the user to review it and click Save.",
  };
}

/** Checks a UI tool: what the UI must do ({ ui: ... }), or a CoreError */
export async function runUiTool(ctx: Ctx, name: string, args: Record<string, unknown>) {
  if (name === "ui_show") return show(ctx, args || {});
  if (name === "ui_form") return form(ctx, args || {});
  throw new CoreError(`Unknown tool: "${name}".`, 404);
}
// #endregion

export default { uiTools, isUiTool, runUiTool, describeContext, uiPath };
