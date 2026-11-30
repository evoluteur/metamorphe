// Evolutility-UI-React :: utils/network.ts

// Builds the graph (objects and the relations between them) of a "world".
// - nodes: the models of the world
// - links: "lov" fields pointing to another object, and "collection"s

import type { Model, RecordData } from "types/model";

export interface NetworkNode {
  id: string;
  label: string;
  icon?: string;
  /** Number of relations with other objects */
  degree: number;
}

export interface NetworkLink {
  source: string;
  target: string;
  label: string;
  kind: "lov" | "collection";
}

export interface Network {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

/** Models of a world (all active models when the model has no world) */
export const worldModels = (
  models: Model[],
  world: string | undefined,
): Model[] =>
  models.filter((m) => m.active !== false && (!world || m.world === world));

export const buildNetwork = (models: Model[]): Network => {
  const ids = new Set(models.map((m) => m.id));
  const links: NetworkLink[] = [];
  const seen = new Set<string>();
  const addLink = (l: NetworkLink) => {
    const key = [l.kind, l.source, l.target, l.label].join("|");
    if (ids.has(l.target) && !seen.has(key)) {
      seen.add(key);
      links.push(l);
    }
  };
  models.forEach((m) => {
    m.fields?.forEach((f) => {
      if (f.type === "lov" && f.object) {
        addLink({
          source: m.id,
          target: f.object,
          label: f.label || f.id,
          kind: "lov",
        });
      }
    });
    m.collections?.forEach((c) => {
      const target = c.object || c.id;
      addLink({
        source: m.id,
        target,
        label: c.title || target,
        kind: "collection",
      });
    });
  });
  const degree: Record<string, number> = {};
  links.forEach((l) => {
    degree[l.source] = (degree[l.source] || 0) + 1;
    if (l.target !== l.source) degree[l.target] = (degree[l.target] || 0) + 1;
  });
  return {
    nodes: models.map((m) => ({
      id: m.id,
      label: m.namePlural || m.name || m.id,
      icon: m.icon,
      degree: degree[m.id] || 0,
    })),
    links,
  };
};

// #region ---------------- Records ----------------

export interface RecordNode {
  /** Unique id: "entity:id" */
  id: string;
  entity: string;
  recordId: string | number;
  label: string;
}

export interface RecordLink {
  source: string;
  target: string;
  /** "member": record of an object. "relation": lov field or collection */
  kind: "member" | "relation";
  label?: string;
}

export interface RecordsNetwork {
  nodes: RecordNode[];
  links: RecordLink[];
}

export const recordTitle = (m: Model, d: RecordData): string => {
  const v = m.titleFunction
    ? m.titleFunction({ ...d })
    : d[m.titleField || m.fields[0]?.id];
  return String((v && typeof v === "object" ? v.name : v) ?? d.id);
};

/**
 * Records (dots) of the objects, linked to their object ("member") and to
 * the records they point to with lov fields ("relation"). Collections are the
 * other end of those same lov fields, so they are not added twice.
 */
export const buildRecordsNetwork = (
  models: Model[],
  records: Record<string, RecordData[]>,
): RecordsNetwork => {
  const nodes: RecordNode[] = [];
  const links: RecordLink[] = [];
  const ids = new Set<string>();
  models.forEach((m) => {
    (records[m.id] || []).forEach((d) => {
      const id = `${m.id}:${d.id}`;
      ids.add(id);
      nodes.push({
        id,
        entity: m.id,
        recordId: d.id as string | number,
        label: recordTitle(m, d),
      });
      links.push({ source: id, target: m.id, kind: "member" });
    });
  });
  models.forEach((m) => {
    const lovs = m.fields.filter((f) => f.type === "lov" && f.object);
    (records[m.id] || []).forEach((d) => {
      lovs.forEach((f) => {
        const v = d[f.id];
        const target = `${f.object}:${v && typeof v === "object" ? v.id : v}`;
        if (v && ids.has(target)) {
          links.push({
            source: `${m.id}:${d.id}`,
            target,
            kind: "relation",
            label: f.label,
          });
        }
      });
    });
  });
  return { nodes, links };
};

export interface TagsNetwork {
  /** Tags (id: "tag:{name}") w/ their number of records */
  nodes: { id: string; label: string; count: number }[];
  /** Record ("{object}:{id}") -> tag */
  links: { source: string; target: string }[];
}

/** Tags of the records (from "_tags" of the lists), linked to their records */
export const buildTagsNetwork = (
  models: Model[],
  records: Record<string, RecordData[]>,
): TagsNetwork => {
  const counts = new Map<string, number>();
  const links: TagsNetwork["links"] = [];
  models.forEach((m) => {
    (records[m.id] || []).forEach((d) => {
      const tags = Array.isArray(d._tags) ? (d._tags as string[]) : [];
      tags.forEach((t) => {
        const id = "tag:" + t.toLowerCase();
        counts.set(t.toLowerCase(), (counts.get(t.toLowerCase()) || 0) + 1);
        links.push({ source: `${m.id}:${d.id}`, target: id });
      });
    });
  });
  const labels = new Map<string, string>();
  models.forEach((m) =>
    (records[m.id] || []).forEach((d) =>
      ((d._tags as string[] | undefined) || []).forEach((t) => {
        if (!labels.has(t.toLowerCase())) labels.set(t.toLowerCase(), t);
      }),
    ),
  );
  return {
    nodes: [...counts.entries()].map(([k, count]) => ({
      id: "tag:" + k,
      label: labels.get(k) || k,
      count,
    })),
    links,
  };
};
// #endregion
