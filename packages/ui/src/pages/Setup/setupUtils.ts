// @metamorphe/ui :: pages/Setup/setupUtils.ts
// Helpers of the Setup page: templates by category, messages of the results.
// (c) 2026 Olivier Giulieri

import type { TemplateInfo, TemplateReport } from "types/api";

export const fill = (txt: string, ...values: (string | number)[]) =>
  values.reduce<string>(
    (acc, v, i) => acc.replace("{" + i + "}", String(v)),
    txt,
  );

// - order of the categories on the Setup page (others after them, in the
// - order of the library; templates w/o category last)
export const categoryOrder = [
  "Organizer",
  "Collections",
  "Cooking",
  "Music",
  "Developer",
  "Spirituality",
];

const rank = (category: string) => {
  if (!category) return categoryOrder.length + 1;
  const i = categoryOrder.indexOf(category);
  return i < 0 ? categoryOrder.length : i;
};

// - templates by category (in the order above, then the library's)
export const byCategory = (list: TemplateInfo[]) => {
  const groups: { category: string; items: TemplateInfo[] }[] = [];
  list.forEach((bp) => {
    const category = bp.category || "";
    let g = groups.find((x) => x.category === category);
    if (!g) groups.push((g = { category, items: [] }));
    g.items.push(bp);
  });
  // - stable sort: categories not in the list keep the library's order
  return groups.sort((a, b) => rank(a.category) - rank(b.category));
};

// - state of a section's checkbox from the apps picked in it
export const groupState = (
  ids: string[],
  picked: string[],
): "all" | "some" | "none" => {
  const n = ids.filter((id) => picked.includes(id)).length;
  return n === 0 ? "none" : n === ids.length ? "all" : "some";
};

// - section checkbox: picks all its apps, or unpicks them all if all picked
export const toggleGroup = (ids: string[], picked: string[]): string[] =>
  groupState(ids, picked) === "all"
    ? picked.filter((id) => !ids.includes(id))
    : [...picked, ...ids.filter((id) => !picked.includes(id))];

export const isPartly = (bp: TemplateInfo) =>
  !bp.installed && bp.models.some((m) => m.installed);

// - objects of other templates that the picked ones create too
export const extraObjects = (
  picked: string[],
  list: TemplateInfo[],
): string[] => {
  const inPicked = new Set(
    list.filter((b) => picked.includes(b.id)).flatMap((b) => b.models),
  );
  const ids = new Set([...inPicked].map((m) => m.id));
  return [
    ...new Set(
      list
        .filter((b) => picked.includes(b.id))
        .flatMap((b) => b.requires)
        .filter((id) => !ids.has(id)),
    ),
  ];
};

export type ReportLine = {
  type: "success" | "info" | "danger";
  model: string;
  rows?: number;
  error?: string;
};

export const reportLines = (reports: TemplateReport[]): ReportLine[] =>
  reports.flatMap((r) =>
    r.models.map((m) => ({
      type:
        m.status === "created"
          ? "success"
          : m.status === "exists"
            ? "info"
            : "danger",
      model: m.id,
      rows: m.rows,
      error: m.error,
    })),
  );

// - app installed again (or under another name): its name, and new tables
//   or the tables of the first one (shared data)
export interface AppCopy {
  name: string;
  newTables: boolean;
}

// - the copies of the picked apps that have a name
export const copiesToSend = (
  picked: string[],
  copies: Record<string, AppCopy>,
): Record<string, AppCopy> =>
  Object.fromEntries(
    picked
      .filter((id) => copies[id]?.name.trim())
      .map((id) => [id, { ...copies[id], name: copies[id].name.trim() }]),
  );

// - first picked app already installed w/o a new name (its name), or ""
export const missingNames = (
  picked: string[],
  list: TemplateInfo[],
  copies: Record<string, AppCopy>,
): string => {
  const bp = list.find(
    (b) =>
      picked.includes(b.id) &&
      (b.installed || isPartly(b)) &&
      !copies[b.id]?.name.trim(),
  );
  return bp ? bp.name : "";
};

// - first picked app w/ a value to ask that is empty (its name and the
//   label of the value), or null
export const missingParam = (
  picked: string[],
  list: TemplateInfo[],
  params: Record<string, Record<string, string>>,
): { app: string; label: string } | null => {
  for (const b of list) {
    if (!picked.includes(b.id)) continue;
    const p = (b.params || []).find((x) => !params[b.id]?.[x.id]?.trim());
    if (p) return { app: b.name, label: p.label };
  }
  return null;
};

// - the values of the picked apps (trimmed)
export const paramsToSend = (
  picked: string[],
  params: Record<string, Record<string, string>>,
): Record<string, Record<string, string>> =>
  Object.fromEntries(
    picked
      .filter((id) => params[id])
      .map((id) => [
        id,
        Object.fromEntries(
          Object.entries(params[id]).map(([k, v]) => [k, v.trim()]),
        ),
      ]),
  );
