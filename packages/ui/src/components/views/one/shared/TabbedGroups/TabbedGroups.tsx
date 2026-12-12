// Evolutility-UI-React :: views/one/shared/TabbedGroups/TabbedGroups.tsx
// Panels of the Edit and Browse views, in tabs when the model has groups of
// type "tab" (see utils/tabs.ts). The panes of the tabs not shown are
// hidden (not removed): the fields keep their values.
// (c) 2026 Olivier Giulieri

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import classnames from "classnames";
import { splitTabs } from "utils/tabs";
import type { LayoutPanel } from "types/model";

import "./TabbedGroups.scss";

export interface TabbedGroupsProps {
  groups: LayoutPanel[];
  /** Panel of a group (by its index in groups) */
  renderPanel: (group: LayoutPanel, index: number) => ReactNode;
  /** Indexes of panels w/ a problem (ex: invalid fields): their tab is
   *  flagged, and the first one is shown */
  flagged?: number[];
}

const TabbedGroups = ({ groups, renderPanel, flagged }: TabbedGroupsProps) => {
  const { before, tabs } = splitTabs(groups);
  const uid = useId();
  // - tab picked by the user, and the problems (flagged panels) then
  const [picked, setPicked] = useState<{ index: number; flags: string } | null>(
    null,
  );
  const flaggedKey = (flagged || []).join(",");
  const setActive = (index: number) => setPicked({ index, flags: flaggedKey });
  // - new problems: the first tab w/ one is shown (until another pick)
  const flaggedTab =
    flaggedKey && picked?.flags !== flaggedKey
      ? tabs.find((t) => t.panels.includes(Number(flaggedKey.split(",")[0])))
      : undefined;
  const active = flaggedTab ? flaggedTab.index : (picked?.index ?? null);

  if (!tabs.length) {
    return <>{groups.map((g, idx) => renderPanel(g, idx))}</>;
  }
  const current = tabs.find((t) => t.index === active) || tabs[0];
  const isFlagged = (panels: number[]) =>
    panels.some((p) => flagged?.includes(p));

  // - keyboard: arrows (and Home, End) move to another tab
  const onKey = (e: KeyboardEvent, pos: number) => {
    const next =
      e.key === "ArrowRight"
        ? (pos + 1) % tabs.length
        : e.key === "ArrowLeft"
          ? (pos - 1 + tabs.length) % tabs.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? tabs.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(tabs[next].index);
    document.getElementById(`${uid}-tab-${tabs[next].index}`)?.focus();
  };

  return (
    <>
      {before.map((idx) => renderPanel(groups[idx], idx))}
      <div className="evo-tabs">
        <div className="evo-tabs-bar" role="tablist">
          {tabs.map((t, pos) => {
            const g = groups[t.index];
            const selected = t === current;
            return (
              <button
                key={t.index}
                id={`${uid}-tab-${t.index}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${uid}-pane-${t.index}`}
                tabIndex={selected ? 0 : -1}
                className={classnames("evo-tab", {
                  active: selected,
                  flagged: isFlagged(t.panels),
                })}
                onClick={() => setActive(t.index)}
                onKeyDown={(e) => onKey(e, pos)}
              >
                {g.label || g.title || "Tab " + (pos + 1)}
              </button>
            );
          })}
        </div>
        {tabs.map((t) => (
          <div
            key={t.index}
            id={`${uid}-pane-${t.index}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${t.index}`}
            className="evo-tab-pane evol-pnls"
            hidden={t !== current}
          >
            {t.panels.map((idx) => renderPanel(groups[idx], idx))}
          </div>
        ))}
      </div>
    </>
  );
};

export default TabbedGroups;
