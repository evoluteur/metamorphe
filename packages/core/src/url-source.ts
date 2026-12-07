/*!
 * @metamorphe/core :: url-source.ts
 * Records from a link: a Google Sheet, or any CSV or JSON file on the web.
 * Used by the import page (to read the link) and to refresh the records of a
 * model later (model.source = { fetch: "url", params: { url }, columns }).
 * - Google Sheet: the tab of the link, as CSV (the sheet must be shared as
 *   "Anyone with the link can view").
 * - GitHub file page (".../blob/...") -> its raw content.
 * - CSV (comma, semicolon, tab or pipe; first line: column names) or JSON
 *   (a list of objects, or an object w/ a list of objects).
 * Links to private networks (localhost, 10.x, 192.168.x...) are refused,
 * unless ALLOW_PRIVATE_URLS=true (ex: a file on the local network).
 */

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { CoreError } from "./errors.ts";
import type { Field, Model } from "./types.ts";

type Row = Record<string, unknown>;

export interface Table {
  headers: string[];
  rows: string[][];
}

export interface UrlData {
  /** Content as text (CSV or JSON) */
  text: string;
  format: "csv" | "json";
  /** Name of the source (ex: "Google Sheet", "example.com") */
  label: string;
}

const maxBytes = 10 * 1024 * 1024;
const timeoutMs = 20000;
const maxRedirects = 3;
export const urlMaxRows = 10000;

// #region ----- Links -------------------------------------------------------

/** Spreadsheet and tab of a Google Sheets link (null: not a sheet link) */
export const parseSheetUrl = (url: string) => {
  const m = url.trim().match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
  if (!m) return null;
  const gid = url.match(/[#&?]gid=(\d+)/)?.[1];
  return { id: m[1], gid };
};

/** Url to download (ex: a Google Sheet -> its tab as CSV) */
export const downloadUrl = (url: string): string => {
  const sheet = parseSheetUrl(url);
  if (sheet) {
    return (
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheet.id)}/gviz/tq?tqx=out:csv&headers=1` +
      (sheet.gid ? `&gid=${encodeURIComponent(sheet.gid)}` : "")
    );
  }
  // - https://github.com/u/r/blob/main/a.csv -> raw.githubusercontent.com/u/r/main/a.csv
  const gh = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
  if (gh) return `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}/${gh[3]}`;
  return url.trim();
};

/** Name of the source, for the "Fetch from ..." menu */
export const urlLabel = (url: string): string => {
  if (parseSheetUrl(url)) return "Google Sheet";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "URL";
  }
};

// - loopback, private, link-local, unique local, unspecified
export const isPrivateIp = (ip: string): boolean => {
  const v4 = ip.replace(/^::ffff:/i, "");
  if (isIP(v4) === 4) {
    const [a, b] = v4.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  const x = ip.toLowerCase();
  return x === "::" || x === "::1" || /^f[cd]/.test(x) || /^fe[89ab]/.test(x);
};

async function checkUrl(url: string): Promise<URL> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new CoreError(`Not a valid link: "${url}".`);
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    throw new CoreError("Only http and https links can be read.");
  }
  if (process.env.ALLOW_PRIVATE_URLS === "true") return u;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  let ips: string[];
  try {
    ips = isIP(host)
      ? [host]
      : (await lookup(host, { all: true })).map((a) => a.address);
  } catch {
    throw new CoreError(`Unknown host: "${u.hostname}".`, 502);
  }
  if (host === "localhost" || ips.some(isPrivateIp)) {
    throw new CoreError(
      "Links to the local network are not allowed (set ALLOW_PRIVATE_URLS=true to allow them).",
    );
  }
  return u;
}
// #endregion

// #region ----- Download ----------------------------------------------------

/** Content of the link (CSV or JSON). Throws if it can't be read. */
export async function fetchUrl(url: string): Promise<UrlData> {
  const label = urlLabel(url);
  let target = downloadUrl(url);
  let res: Response | null = null;
  for (let i = 0; i <= maxRedirects; i++) {
    const u = await checkUrl(target);
    try {
      res = await fetch(u, {
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "User-Agent": "metamorphe",
          Accept: "text/csv, application/json, text/plain, */*",
        },
      });
    } catch (err) {
      throw new CoreError(
        `Could not reach ${label} (${(err as Error).message}).`,
        502,
      );
    }
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      target = new URL(next, u).href;
      continue;
    }
    break;
  }
  if (!res || !res.ok) {
    throw new CoreError(
      res && res.status >= 300 && res.status < 400
        ? `Too many redirects (${label}).`
        : `${label} answered w/ an error (${res?.status}).`,
      502,
    );
  }
  const size = Number(res.headers.get("content-length") || 0);
  if (size > maxBytes) {
    throw new CoreError(`The file is too big (max ${maxBytes / 1048576} MB).`);
  }
  const text = await res.text();
  if (text.length > maxBytes) {
    throw new CoreError(`The file is too big (max ${maxBytes / 1048576} MB).`);
  }
  const type = res.headers.get("content-type") || "";
  // - private sheets (and most errors) answer w/ a web page
  if (/html/i.test(type) || /^\s*</.test(text)) {
    throw new CoreError(
      parseSheetUrl(url)
        ? 'The sheet could not be read. Is it shared as "Anyone with the link can view"?'
        : "This link is a web page, not a CSV or JSON file.",
    );
  }
  const json =
    /json/i.test(type) ||
    /\.json(\?|#|$)/i.test(new URL(target).pathname) ||
    /^\s*[[{]/.test(text);
  return { text, format: json ? "json" : "csv", label };
}
// #endregion

// #region ----- Parsing (same rules as the import page: ui/src/utils/csv.ts, jsonData.ts) ---

const delimiters = [",", ";", "\t", "|"];

const detectDelimiter = (text: string): string => {
  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  let best = ",";
  let bestCount = 0;
  delimiters.forEach((d) => {
    let inQuotes = false;
    let count = 0;
    for (const c of firstLine) {
      if (c === '"') inQuotes = !inQuotes;
      else if (c === d && !inQuotes) count++;
    }
    if (count > bestCount) {
      best = d;
      bestCount = count;
    }
  });
  return best;
};

/** CSV text (RFC 4180) -> headers and rows */
export const parseCsv = (input: string): Table => {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const sep = detectDelimiter(text);
  const lines: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;
  const endValue = () => {
    row.push(value);
    value = "";
  };
  const endRow = () => {
    endValue();
    if (row.length > 1 || row[0].trim() !== "") lines.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        value += c;
      }
    } else if (c === '"' && value === "") {
      inQuotes = true;
    } else if (c === sep) {
      endValue();
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else {
      value += c;
    }
  }
  if (value !== "" || row.length > 0) endRow();
  const headers = (lines.shift() || []).map((h) => h.trim());
  const rows = lines.map((r) =>
    headers.map((_, i) => (r[i] === undefined ? "" : r[i].trim())),
  );
  return { headers, rows };
};

const isRecord = (v: unknown): v is Row =>
  !!v && typeof v === "object" && !Array.isArray(v);

/** JSON text (a list of objects, or an object w/ one) -> headers and rows */
export const parseJson = (text: string): Table => {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    throw new CoreError("The file is not valid JSON.");
  }
  let records: Row[] | null = null;
  if (Array.isArray(v)) {
    records = v.length && v.every(isRecord) ? v : null;
  } else if (isRecord(v)) {
    const list = Object.values(v).find(
      (x) => Array.isArray(x) && x.length > 0 && x.every(isRecord),
    );
    records = (list as Row[] | undefined) || [v];
  }
  if (!records) throw new CoreError("The JSON file has no records.");
  const headers: string[] = [];
  const seen = new Set<string>();
  records.forEach((r) =>
    Object.keys(r).forEach((k) => {
      if (!seen.has(k)) {
        seen.add(k);
        headers.push(k);
      }
    }),
  );
  const cell = (x: unknown) =>
    x === null || x === undefined
      ? ""
      : typeof x === "object"
        ? JSON.stringify(x)
        : String(x);
  return { headers, rows: records.map((r) => headers.map((h) => cell(r[h]))) };
};

export const parseUrlData = (d: Pick<UrlData, "text" | "format">): Table =>
  d.format === "json" ? parseJson(d.text) : parseCsv(d.text);
// #endregion

// #region ----- Values ------------------------------------------------------

const reInt = /^[-+]?\d{1,15}$/;
const reIsoDate = /^\d{4}-\d{2}-\d{2}/;
const bools: Record<string, boolean> = {
  true: true,
  yes: true,
  y: true,
  oui: true,
  "1": true,
  false: false,
  no: false,
  n: false,
  non: false,
  "0": false,
};

// - "2/7/2024" (month first, unless the first number can't be a month)
const toIsoDate = (v: string): string | null => {
  if (reIsoDate.test(v)) return v.slice(0, 10);
  const m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  let month = Number(m[1]);
  let day = Number(m[2]);
  if (month > 12) [month, day] = [day, month];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${m[3]}-${pad(month)}-${pad(day)}`;
};

/** Value of a cell for a field (empty or invalid: null; lov: the text) */
export const cellValue = (v: string, f: Field): unknown => {
  const t = v.trim();
  if (t === "") return null;
  switch (f.type) {
    case "integer":
      return reInt.test(t) ? Number(t) : null;
    case "decimal":
    case "money": {
      const n = Number(t.replace(/[$€£\s]/g, "").replace(",", "."));
      return Number.isFinite(n) ? n : null;
    }
    case "boolean":
      return t.toLowerCase() in bools ? bools[t.toLowerCase()] : null;
    case "date":
      return toIsoDate(t);
    case "json":
      try {
        return JSON.parse(t);
      } catch {
        return null;
      }
    default:
      return t;
  }
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/** Column of each field: the one in "columns" (field id -> column name),
 *  else the column named like the field (its id or label) */
export const columnIndexes = (
  m: Model,
  headers: string[],
  columns: Record<string, string> = {},
): Map<string, number> => {
  const byName = new Map<string, number>();
  headers.forEach((h, i) => {
    if (!byName.has(norm(h))) byName.set(norm(h), i);
  });
  const idx = new Map<string, number>();
  m.fields.forEach((f: Field) => {
    // - not from the source: links to other objects, lists, computed
    if (f.object || f.type === "list" || f.type === "formula" || f.onlyUI) {
      return;
    }
    const names = columns[f.id] ? [columns[f.id]] : [f.id, f.label || ""];
    for (const n of names) {
      const i = byName.get(norm(n));
      if (i !== undefined) {
        idx.set(f.id, i);
        break;
      }
    }
  });
  return idx;
};

/** Rows of the table -> records of the model (lov fields: the text of the
 *  value, ids are found when saved). Rows w/o a title are skipped. */
export function urlRows(
  m: Model,
  table: Table,
  columns: Record<string, string> = {},
): Row[] {
  const idx = columnIndexes(m, table.headers, columns);
  const key = m.titleField || "name";
  if (!idx.has(key)) {
    const col = columns[key] || key;
    throw new CoreError(
      `The column of the title ("${col}") is not in the source. Its columns: ${table.headers.join(", ")}.`,
    );
  }
  const fields = m.fields.filter((f: Field) => idx.has(f.id));
  return table.rows
    .map((r) => {
      const row: Row = {};
      fields.forEach((f: Field) => {
        row[f.id] = cellValue(r[idx.get(f.id)!] ?? "", f);
      });
      return row;
    })
    .filter((row) => row[key] !== null && row[key] !== "");
}
// #endregion
