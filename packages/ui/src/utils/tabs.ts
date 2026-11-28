// Evolutility-UI-React :: utils/tabs.ts
// Tabs of the groups of a model: a group of type "tab" starts a tab, the
// panels after it (until the next tab) are in it; the panels before the
// first tab are above the tabs. Tabs w/o panels are not shown.
// (c) 2026 Olivier Giulieri

export interface TabGroupLike {
  type?: string;
}

export const isTab = (g?: TabGroupLike | null): boolean => g?.type === "tab";

export interface GroupTab {
  /** Index of the tab in the groups */
  index: number;
  /** Indexes of its panels in the groups */
  panels: number[];
}

/** Panels above the tabs, and the tabs w/ their panels (indexes in groups) */
export const splitTabs = (
  groups: TabGroupLike[],
): { before: number[]; tabs: GroupTab[] } => {
  const before: number[] = [];
  const tabs: GroupTab[] = [];
  groups.forEach((g, index) => {
    if (isTab(g)) {
      tabs.push({ index, panels: [] });
    } else if (tabs.length) {
      tabs[tabs.length - 1].panels.push(index);
    } else {
      before.push(index);
    }
  });
  return { before, tabs: tabs.filter((t) => t.panels.length > 0) };
};
