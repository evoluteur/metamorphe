// Evolutility-UI-React :: /ui/Panel.tsx

// Panel to group fields in views Edit and Browse (styled w/ Bootstrap).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useState, type HTMLAttributes, type ReactNode } from "react";
import Badge from "components/ui/Badge/Badge";
import Icon from "components/ui/Icon/Icon";
import classnames from "classnames";

import "./Panel.scss";
import { colsPercent } from "utils/width";

export interface PanelProps {
  /** Panel title (text, or an element: ex: in-place edit) */
  title?: ReactNode;
  /** Number shown in a pill beside the title (hidden when 0 or missing) */
  count?: number | null;
  /** Panel width (columns of a grid of 12: 1 to 12) */
  width?: number;
  /** Panel can be collapsed */
  collapsible?: boolean;
  /** Panel header */
  header?: ReactNode;
  /** Panel footer */
  footer?: ReactNode;
  /** Panel content */
  children?: ReactNode;
  /** Optional additional CSS class name */
  className?: string | null;
  /** Buttons on the right of the title (ex: "Add track") */
  actions?: ReactNode;
  /** Elements over the panel (ex: resize handle in "Edit layout" mode) */
  overlay?: ReactNode;
  /** Events of the panel (ex: drag and drop in "Edit layout" mode) */
  rootProps?: Omit<HTMLAttributes<HTMLDivElement>, "className" | "style">;
}

const Panel = ({
  title = null,
  count = null,
  header = null,
  width = 12,
  collapsible = false,
  children = null,
  footer = null,
  className = null,
  actions = null,
  rootProps,
  overlay = null,
}: PanelProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const clickToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div
      className={classnames("evol-pnl", className || undefined)}
      style={{ width: colsPercent(width) }}
      role="group"
      data-testid="panel"
      {...rootProps}
    >
      <div className={classnames("panel", { collapsed: isCollapsed })}>
        {title && (
          <div
            className={classnames("panel-heading", {
              "with-actions": !!actions,
              collapsible,
            })}
          >
            {collapsible && (
              <Icon
                name={isCollapsed ? "chevron-down" : "chevron-up"}
                onClick={clickToggle}
                size="tiny"
                theme="none"
              />
            )}
            <h2 className="panel-title">{title}</h2>
            {!!count && <Badge text={count} />}
            {actions && <div className="panel-actions">{actions}</div>}
          </div>
        )}
        {header && <div className="panel-header">{header}</div>}
        {children}
        {footer && <div className="panel-footer">{footer}</div>}
      </div>
      {overlay}
    </div>
  );
};

export default Panel;
