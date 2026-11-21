// Evolutility-UI-React :: utils/network.ts

// Builds the graph (objects and the relations between them) of a "world".
// - nodes: the models of the world
// - links: "lov" fields pointing to another object, and "collection"s

import type { Model } from "types/model";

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
