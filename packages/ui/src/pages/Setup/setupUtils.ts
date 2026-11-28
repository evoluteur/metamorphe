// Metamorphe :: pages/Setup/setupUtils.ts
// Helpers of the Setup page: blueprints by category, messages of the results.
// (c) 2026 Olivier Giulieri

import type { BlueprintInfo, BlueprintReport } from "types/api";

export const fill = (txt: string, ...values: (string | number)[]) =>
  values.reduce<string>(
    (acc, v, i) => acc.replace("{" + i + "}", String(v)),
    txt,
  );

// - blueprints by category (in the order of the library)
export const byCategory = (list: BlueprintInfo[]) => {
  const groups: { category: string; items: BlueprintInfo[] }[] = [];
  list.forEach((bp) => {
    const category = bp.category || "";
    let g = groups.find((x) => x.category === category);
    if (!g) groups.push((g = { category, items: [] }));
    g.items.push(bp);
  });
  return groups;
};

export const isPartly = (bp: BlueprintInfo) =>
  !bp.installed && bp.models.some((m) => m.installed);

// - objects of other blueprints that the picked ones create too
export const extraObjects = (
  picked: string[],
  list: BlueprintInfo[],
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

export const reportLines = (reports: BlueprintReport[]): ReportLine[] =>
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
  list: BlueprintInfo[],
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
