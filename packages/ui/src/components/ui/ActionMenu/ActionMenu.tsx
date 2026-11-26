// Vertical ellipsis button (⋮) w/ a menu of actions
import { Fragment, useEffect, useRef, useState } from "react";
import classnames from "classnames";

import "./ActionMenu.scss";

export interface ActionMenuItem {
  id: string;
  label: string;
  onClick: () => void;
  /** Destructive action (red) */
  danger?: boolean;
  /** Items of the same group have no separator between them */
  group?: string;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Accessible name of the button */
  label: string;
}

const ActionMenu = ({ items, label }: ActionMenuProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  // - close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className="evo-action-menu" ref={ref}>
      <button
        type="button"
        className="evo-action-menu-btn"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {open && (
        <div className="evo-action-menu-list" role="menu">
          {items.map((item, idx) => (
            <Fragment key={item.id}>
              {idx > 0 &&
                !(item.group && item.group === items[idx - 1].group) && (
                  <div role="separator" className="evo-action-menu-sep" />
                )}
              <button
                type="button"
                role="menuitem"
                className={classnames({ danger: item.danger })}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.label}
              </button>
            </Fragment>
          ))}
        </div>
      )}
    </span>
  );
};

export default ActionMenu;
