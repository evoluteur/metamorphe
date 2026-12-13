/*!
 * @metamorphe/api :: chat-ui.ts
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
import {
  fieldChartBy,
  fieldInCharts,
  fieldTypes as ft,
} from "@metamorphe/core/dico";
import type { Field } from "@metamorphe/core/types";
import type { Ctx } from "@metamorphe/core/tools";
import type { Model } from "@metamorphe/core/types";

// - path of the views in the UI
export const uiPath = "/apps";

const manyViews = ["list", "cards", "charts", "stats"];
const oneViews = ["browse", "edit"];
// - mass update of the records of a list (w/ its filters and search): admins
const massUpdateView = "massupdate";
// - graph of one field of an object (w/ filters and search), page "Graph" of
// - the Dashboards section (not for the objects of the Admin and Dashboards
// - sections)
const graphView = "graph";
export const graphPath = "/dashboards/graph";
const noGraphWorlds = ["admin", "dashboards"];
// - query parameters of a list which are not field filters
const listParams = ["order", "search", "page"];

// - a filter as the UI writes it, so that the filters of the page show it
// - (ex: the checkboxes of a list of values): "2" or "eq.2" -> "in.2" for a
// - list of values, true/false -> 1/0 for a boolean, "abc" -> "eq.abc"
const filterOps = /^(eq|ne|gt|gte|lt|lte|ct|nct|sw|fw|in)\.|^(null|nn)$/;
export function uiFilter(f: Field, value: unknown): string {
  const v = String(value);
  if (f.type === ft.lov && !f.isArray) {
    if (v.startsWith("eq.")) return "in." + v.slice(3);
    return filterOps.test(v) ? v : "in." + v;
  }
  if (f.type === ft.bool) {
    if (v === "true" || v === "eq.true" || v === "eq.1") return "1";
    if (v === "false" || v === "eq.false" || v === "eq.0") return "0";
    return v;
  }
  return filterOps.test(v) || v === "1" || v === "0" ? v : "eq." + v;
}

// #region ----- Context (page of the user) ------------------------------

export interface ChatContext {
  // - path of the page, w/ its query string ("/apps/todo/list?complete=0")
  path?: string;
}

/** The page the user is looking at, for the system prompt (null: none) */
export function describeContext(context: unknown): string | null {
  const path = (context as ChatContext)?.path;
  if (typeof path !== "string") return null;
  const [pathname, search = ""] = path.slice(0, 500).split("?");
  let m: Model | null | undefined;
  let text: string;
  let view = "",
    id = "";
  if (pathname.startsWith(graphPath + "/")) {
    // - page "Graph" (Dashboards): /dashboards/graph/{world}/{object}/{field}
    const [, entity, fid] = pathname.slice(graphPath.length + 1).split("/");
    m = getModel(entity);
    if (!m || m.dataSource) return null;
    const f = fid ? m.fieldsH?.[fid] : undefined;
    text = `the Graph page (Dashboards) of ${m.id} (${m.label || m.title})`;
    if (f) text += ` by ${f.id} (${f.label})`;
  } else if (pathname.startsWith(uiPath + "/")) {
    let entity;
    [entity, view, id] = pathname.slice(uiPath.length + 1).split("/");
    m = getModel(entity);
    if (!m || m.dataSource) return null;
    text = `the ${view || "list"} view of ${m.id} (${m.label || m.title})`;
  } else {
    return null;
  }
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
      'Show something in the app beside the chat: a list (w/ filters, search, sort), cards, charts, stats, or one record (browse or edit). Use it when showing beats telling (ex: "show my late to-dos").',
    input_schema: {
      type: "object",
      properties: {
        object: {
          type: "string",
          description: 'Id of the object (ex: "todo")',
        },
        view: {
          type: "string",
          enum: [...manyViews, massUpdateView, graphView, ...oneViews],
          description:
            "View (default: list). browse and edit need an id. massupdate (admins): the page to change a field of all the records of the list at once (w/ its filters and search). graph: one graph (bars, pie or table) of one field (needs field), w/ filters and search",
        },
        field: {
          type: "string",
          description:
            "Field to chart, for the graph view: a field w/ chart: true in model_describe (list of values, boolean, number, date, or text)",
        },
        by: {
          type: "string",
          description:
            "Second field of the graph view, to split the counts by its values (stacked bars, ex: tasks by category and by complete): a list of values (one value) or a boolean",
        },
        chartType: {
          type: "string",
          enum: ["bars", "pie", "table"],
          description:
            "Type of graph, for the graph view (default: the last one the user picked)",
        },
        id: {
          type: ["string", "number"],
          description: "Id of the record (browse, edit)",
        },
        filters: {
          type: "object",
          additionalProperties: { type: "string" },
          description:
            'Filters of a list, as in records_list (ex: { "complete": "0" }). Also on the fields of the rows of a collection, as "{collectionId}.{fieldId}": the records w/ at least one such row (ex: { "music_album.title": "ct.blue" }); and on the fields of the record a lov field points to, as "{lovFieldId}.{fieldId}" (ex: { "wine.type": "in.1" })',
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
        object: {
          type: "string",
          description: 'Id of the object (ex: "todo")',
        },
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

// - field of a filter: of the object, of a collection ("{collecId}.{fieldId}"),
// - or of the record of a lov field ("{lovFieldId}.{fieldId}", ex: "wine.type")
const filterField = (m: Model, key: string): Field | undefined => {
  const dot = key.indexOf(".");
  if (dot < 0) return m.fieldsH?.[key];
  const c = m.collecsH?.[key.slice(0, dot)];
  const lf = m.fieldsH?.[key.slice(0, dot)];
  const object =
    c?.object || (lf?.type === "lov" && !lf.isArray ? lf.object : undefined);
  const om = object ? getModel(object) : null;
  return om && !om.dataSource ? om.fieldsH?.[key.slice(dot + 1)] : undefined;
};

async function show(ctx: Ctx, a: Record<string, unknown>) {
  const m = modelOf(a.object);
  const view = String(a.view || "list");
  if (![...manyViews, massUpdateView, graphView, ...oneViews].includes(view)) {
    throw new CoreError(`Unknown view: "${view}".`, 400);
  }
  if (view === massUpdateView && !hasRole(ctx.role, "admin")) {
    throw new CoreError("Not allowed (admin role needed).", 403);
  }
  let path = `${uiPath}/${m.id}/${view}`;
  if (view === graphView) {
    if (noGraphWorlds.includes(m.world || "")) {
      throw new CoreError(`No graph for "${m.id}".`, 400);
    }
    const fid = String(a.field || "");
    const f = m.fieldsH?.[fid];
    if (!f || !fieldInCharts(f)) {
      throw new CoreError(
        `"${fid}" is not a field to chart of "${m.id}" (fields w/ chart: true in model_describe). See model_describe.`,
        400,
      );
    }
    path = [graphPath, encodeURIComponent(m.world || "-"), m.id, fid].join("/");
  }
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
      // - field of the object, of the rows of a collection ("albums.year":
      // - the records w/ at least one such row), or of the record of a lov
      // - field ("wine.type")
      const f = listParams.includes(k) ? undefined : filterField(m, k);
      if (!f) {
        throw new CoreError(`Unknown field: "${k}". See model_describe.`, 400);
      }
      query.set(k, uiFilter(f, v));
    });
    if (a.search) query.set("search", String(a.search));
    if (view === graphView && a.chartType) {
      if (!["bars", "pie", "table"].includes(String(a.chartType))) {
        throw new CoreError(
          `Unknown chart type: "${a.chartType}" (bars, pie or table).`,
          400,
        );
      }
      query.set("_type", String(a.chartType));
    }
    if (view === graphView && a.by) {
      const fb = m.fieldsH?.[String(a.by)];
      if (!fb || !fieldChartBy(fb) || fb.id === String(a.field)) {
        throw new CoreError(
          `"${a.by}" can't split a graph of "${m.id}" (a list of values or a boolean, not the field of the graph).`,
          400,
        );
      }
      query.set("_by", fb.id);
    }
    if (a.order && view !== graphView) {
      const [fid] = String(a.order).split(".");
      if (!m.fieldsH?.[fid]) {
        throw new CoreError(
          `Unknown field: "${fid}". See model_describe.`,
          400,
        );
      }
      query.set("order", String(a.order));
    }
    const qs = query.toString();
    if (qs) path += "?" + qs;
  }
  return {
    ui: "show",
    path,
    next: "It is shown in the app. Say it in a few words.",
  };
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
export async function runUiTool(
  ctx: Ctx,
  name: string,
  args: Record<string, unknown>,
) {
  if (name === "ui_show") return show(ctx, args || {});
  if (name === "ui_form") return form(ctx, args || {});
  throw new CoreError(`Unknown tool: "${name}".`, 404);
}
// #endregion

export default { uiTools, isUiTool, runUiTool, describeContext, uiPath };
