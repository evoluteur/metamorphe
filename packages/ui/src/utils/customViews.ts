/*
  Evolutility-UI-React :: utils/customViews.ts

  Custom views (model "view", table "evol_view"): html, css and js
  generated for the records of an object, run in a sandboxed iframe (no
  same-origin: no session, no API, no network). The app adds:
  - the design system: the variables of the theme and a base stylesheet,
  - the bridge "evol.js" (window.evol), which talks w/ the app by messages:
      evol.onData(fn)          fn({ model, record, records, canEdit, mode,
                               invalids }) on load and refresh
      evol.update(id, values)  changes a record (values by field id, lov: id):
                               a promise, rejected w/ the message (and the
                               invalid fields in err.invalids)
      evol.open(id)            opens a record (Browse)
      evol.setQuery(query)     Many views: other records (search, page, order,
                               filters by field id, as in the url of a list)
      evol.format(fid, value)  value of a field as text (lov names, dates…)
  Kinds: One (a record), Handful (2 to 10 records checked in a list: url
  "?ids=1,2,3"), Many (the records of a list, w/ its filters and paging).
  Changes are saved at once, or kept until the Save button of the app
  (field "saveMode" of the view: mode "draft", One views only).

  (c) 2026 Olivier Giulieri
*/

import type { Field, Model, RecordData } from "types/model";
import type { Role } from "types/api";

// - kinds of views (ids of the list of the field "kind")
export const viewKinds = { one: 1, handful: 2, many: 3 } as const;

// - changes asked by the view (ids of the list of the field "saveMode"):
//   saved at once, or kept until the Save button of the app
export const viewSaveModes = { now: 1, withSave: 2 } as const;

// - most records of a Handful view
export const handfulMax = 10;

// - ids of the records of a Handful view in the url ("ids=1,2,3")
export const handfulIds = (param: string | null): string[] =>
  [...new Set((param || "").split(",").filter(Boolean))]
    .filter((id) => /^[\w.-]{1,64}$/.test(id))
    .slice(0, handfulMax);

// - roles (ids of the list of the field "roles")
const roleIds: Record<Role, number> = {
  viewer: 1,
  editor: 2,
  designer: 3,
  admin: 4,
};

// - record of a custom view (as the views get it from the API)
export interface ViewDef {
  id: number | string;
  label?: string;
  entity?: string;
  kind?: { id: unknown } | number | null;
  roles?: ({ id: unknown } | number)[] | null;
  saveMode?: { id: unknown } | number | null;
  html?: string | null;
  css?: string | null;
  js?: string | null;
}

const idOf = (v: unknown) =>
  v && typeof v === "object" && "id" in v ? (v as { id: unknown }).id : v;

// - kind of a view (viewKinds), One by default
export const viewKindOf = (def: Pick<ViewDef, "kind">): number =>
  Number(idOf(def.kind)) || viewKinds.one;

// - changes kept until the Save button of the app ("draft")
export const isDraftView = (def: Pick<ViewDef, "saveMode">): boolean =>
  idOf(def.saveMode) === viewSaveModes.withSave;

// - the role sees the view (no roles: everyone who can see the object)
export const viewVisibleTo = (
  roles: ViewDef["roles"],
  role: Role | null | undefined,
): boolean =>
  !roles?.length || (!!role && roles.map(idOf).includes(roleIds[role]));

// - more data sent to the view
export interface ViewPayloadExtra {
  /** The user can change the records (editor and up) */
  canEdit?: boolean;
  /** "now": changes saved at once, "draft": kept until Save */
  mode?: "now" | "draft";
  /** Invalid fields (Save refused), by field id */
  invalids?: Record<string, string> | null;
  /** Many views: query of the list (search, page, order, filters), number
   *  of records matching it, records per page */
  query?: Record<string, string | number | undefined>;
  total?: number;
  pageSize?: number;
}

// - data sent to the view: the model (w/o functions) and the records
export const viewPayload = (
  model: Model,
  records: RecordData[],
  extra: ViewPayloadExtra = {},
) => ({
  model: {
    id: model.id,
    name: model.name,
    namePlural: model.namePlural,
    titleField: model.titleField,
    fields: model.fields.map((f: Field) => ({
      id: f.id,
      label: f.label,
      type: f.type,
      isArray: !!f.isArray,
      list: f.list?.map((i) => ({ id: i.id, text: i.text })),
    })),
  },
  record: records[0] ?? null,
  records,
  canEdit: !!extra.canEdit,
  mode: extra.mode || "now",
  invalids: extra.invalids || null,
  query: extra.query || {},
  total: extra.total ?? records.length,
  pageSize: extra.pageSize ?? records.length,
});

// - variables of the theme (--evo-*), w/ their current values
export const themeVars = (): Record<string, string> => {
  const names = new Set<string>();
  Array.from(document.styleSheets).forEach((sheet) => {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      return; // - other origin
    }
    Array.from(rules).forEach((r) => {
      const style = (r as CSSStyleRule).style;
      if (!style) return;
      Array.from(style).forEach((p) => {
        if (p.startsWith("--evo-")) names.add(p);
      });
    });
  });
  const cs = getComputedStyle(document.documentElement);
  const vars: Record<string, string> = {};
  names.forEach((n) => (vars[n] = cs.getPropertyValue(n).trim()));
  return vars;
};

// - base stylesheet of the views (the design system of the app)
export const baseCss = `
*{box-sizing:border-box}
html,body{margin:0;background:transparent;color:var(--evo-text);font-family:"Open Sans",system-ui,sans-serif;font-size:14px;line-height:1.4}
a{color:var(--evo-link)}
a:hover{color:var(--evo-link-hover)}
h1,h2,h3{margin:0 0 8px;font-weight:600}
.evol-panel{background:var(--evo-bg);border:1px solid var(--evo-border);border-radius:6px;padding:12px 16px;margin-bottom:12px}
.evol-label{color:var(--evo-label);font-size:12px}
.evol-muted{color:var(--evo-text-secondary)}
.evol-badge{display:inline-block;background:var(--evo-bg-badge);border-radius:10px;padding:1px 8px;font-size:12px}
input,select,textarea{font:inherit;color:var(--evo-text-input);background:var(--evo-bg-input);border:1px solid var(--evo-border-input);border-radius:4px;padding:4px 8px}
input::placeholder,textarea::placeholder{color:var(--evo-placeholder)}
button,.evol-btn{font:inherit;color:var(--evo-btn-default-text);background:var(--evo-btn-default-bg);border:1px solid var(--evo-border);border-radius:4px;padding:4px 12px;cursor:pointer}
button:hover,.evol-btn:hover{background:var(--evo-btn-default-bg-hover);border-color:var(--evo-btn-default-border-hover)}
`;

// - the bridge (window.evol): messages w/ the app (the parent window)
export const bridgeJs = `(function () {
  var handlers = [], last = null, fields = {}, asked = {}, n = 0;
  function post(type, payload) {
    parent.postMessage({ evol: 1, type: type, payload: payload }, "*");
  }
  // - light / dark: color scheme (form controls, scrollbars), data-theme
  //   (for the css of the view) and the variables of the theme
  function setTheme(t) {
    var root = document.documentElement;
    if (t.theme) {
      root.setAttribute("data-theme", t.theme);
      root.style.colorScheme = t.theme;
    }
    Object.keys(t.vars || {}).forEach(function (k) { root.style.setProperty(k, t.vars[k]); });
  }
  function one(f, v) {
    if (v && typeof v === "object") return v.name != null ? String(v.name) : JSON.stringify(v);
    var t = f && f.type;
    if (t === "boolean") return v ? "Yes" : "No";
    if (t === "date" && /^\\d{4}-\\d{2}-\\d{2}/.test(String(v))) {
      var p = String(v).slice(0, 10).split("-");
      return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString();
    }
    if (t === "datetime") { var d = new Date(v); return isNaN(d) ? String(v) : d.toLocaleString(); }
    if ((t === "integer" || t === "decimal" || t === "money") && v !== "" && !isNaN(v)) return Number(v).toLocaleString();
    if (t === "lov" && f.list) {
      for (var i = 0; i < f.list.length; i++) if (f.list[i].id == v) return f.list[i].text;
    }
    return String(v);
  }
  window.addEventListener("message", function (e) {
    if (e.source !== parent) return;
    var m = e.data;
    if (!m || m.evol !== 1) return;
    if (m.type === "theme" && m.payload) setTheme(m.payload);
    if (m.type === "reply" && m.payload && asked[m.payload.req]) {
      var a = asked[m.payload.req];
      delete asked[m.payload.req];
      if (m.payload.error) {
        var err = new Error(m.payload.error);
        err.invalids = m.payload.invalids || null;
        a.reject(err);
      } else {
        a.resolve(m.payload.result);
      }
    }
    if (m.type === "data") {
      last = m.payload;
      fields = {};
      ((last.model && last.model.fields) || []).forEach(function (f) { fields[f.id] = f; });
      handlers.forEach(function (fn) {
        try { fn(last); } catch (err) { console.error(err); }
      });
    }
  });
  window.evol = {
    onData: function (fn) {
      handlers.push(fn);
      if (last) fn(last);
    },
    open: function (id) { post("open", { id: id }); },
    setQuery: function (query) { post("query", { query: query }); },
    update: function (id, values) {
      return new Promise(function (resolve, reject) {
        var req = ++n;
        asked[req] = { resolve: resolve, reject: reject };
        post("update", { req: req, id: id, values: values });
      });
    },
    format: function (fid, v) {
      if (v === null || v === undefined || v === "") return "";
      var f = fields[fid];
      return Array.isArray(v) ? v.map(function (x) { return one(f, x); }).join(", ") : one(f, v);
    },
    get data() { return last; }
  };
  // - height of the view (the app sizes the iframe to it)
  var h = 0;
  function size() {
    var n = document.documentElement.scrollHeight;
    if (n !== h) { h = n; post("resize", { height: n }); }
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(document.documentElement);
  window.addEventListener("load", size);
  post("ready");
})();`;

// - "</script>" or "</style>" in the code would end its tag
const noClose = (code: string, tag: string) =>
  code.replace(new RegExp("</" + tag, "gi"), "<\\/" + tag);

// - theme of the app for the views: light / dark and the variables
export interface ViewTheme {
  theme: "light" | "dark";
  vars: Record<string, string>;
}

// - variables as css (values from the css of the app, w/o "<", "{" or "}")
const varsCss = (vars: Record<string, string> = {}) =>
  Object.entries(vars)
    .filter(([k]) => /^--[\w-]+$/.test(k))
    .map(([k, v]) => `${k}:${String(v).replace(/[<{}]/g, "")};`)
    .join("");

// - page of the iframe: CSP (no network), theme (the iframe gets the color
//   scheme of the app from the start: no light flash in dark mode), design
//   system, html, bridge, js
export const viewSrcDoc = (
  def: Pick<ViewDef, "html" | "css" | "js">,
  origin: string = window.location.origin,
  theme?: ViewTheme,
): string => `<!doctype html>
<html${theme ? ` data-theme="${theme.theme === "dark" ? "dark" : "light"}"` : ""}><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: ${origin}; font-src data: ${origin}">
<style>:root{color-scheme:${theme?.theme === "dark" ? "dark" : "light"};${varsCss(theme?.vars)}}</style>
<style>${baseCss}</style>
<style>${noClose(def.css || "", "style")}</style>
</head><body>
${def.html || ""}
<script>${noClose(bridgeJs, "script")}</script>
<script>${noClose(def.js || "", "script")}</script>
</body></html>`;

// - message from a view: { evol: 1, type, payload }
export interface ViewMessage {
  evol: 1;
  type: string;
  payload?: Record<string, unknown>;
}
export const isViewMessage = (d: unknown): d is ViewMessage =>
  !!d && typeof d === "object" && (d as { evol?: unknown }).evol === 1;

// - query asked by a Many view (evol.setQuery) as the search of the url:
//   search, page, order and filters on the fields of the model only
const orderRegex = /^\w+(\.(asc|desc))?(,\w+(\.(asc|desc))?)*$/;
export const viewQuerySearch = (model: Model, query: unknown): string => {
  const params = new URLSearchParams();
  if (!query || typeof query !== "object" || Array.isArray(query)) return "";
  Object.entries(query as Record<string, unknown>).forEach(([k, v]) => {
    if (v === null || v === undefined || v === "") return;
    if (typeof v !== "string" && typeof v !== "number") return;
    const val = String(v).slice(0, 500);
    if (k === "page") {
      const n = Number(v);
      if (Number.isInteger(n) && n > 0) params.set(k, String(n));
    } else if (k === "order") {
      if (orderRegex.test(val)) params.set(k, val);
    } else if (k === "search" || Object.hasOwn(model.fieldsH || {}, k)) {
      params.set(k, val);
    }
  });
  const s = params.toString();
  return s ? "?" + s : "";
};

// - record id asked by a view (number or simple text)
export const safeRecordId = (id: unknown): string | null =>
  (typeof id === "number" && Number.isFinite(id)) ||
  (typeof id === "string" && /^[\w.-]{1,64}$/.test(id))
    ? String(id)
    : null;
