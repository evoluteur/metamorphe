// Vertical ellipsis button (⋮) w/ a menu of actions (and sub-menus)
import { Fragment, useEffect, useRef, useState } from "react";
import classnames from "classnames";

import "./ActionMenu.scss";

export interface ActionMenuItem {
  id: string;
  label: string;
  /** Action (not needed for an item w/ a sub-menu) */
  onClick?: () => void;
  /** Sub-menu (opens on hover or click) */
  items?: ActionMenuItem[];
  /** Destructive action (red) */
  danger?: boolean;
  /** Items of the same group have no separator between them */
  group?: string;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Accessible name of the button */
  label: string;
  /** Text button (w/ this text and a chevron) instead of the ⋮ icon */
  buttonText?: string;
  /** Icon ⋯ (horizontal) instead of ⋮ */
  horizontal?: boolean;
}

const ActionMenu = ({
  items,
  label,
  buttonText,
  horizontal = false,
}: ActionMenuProps) => {
  const [open, setOpen] = useState(false);
  // - id of the open sub-menu
  const [sub, setSub] = useState<string | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  const close = () => {
    setOpen(false);
    setSub(null);
  };

  // - close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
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
      {buttonText ? (
        <button
          type="button"
          className="btn btn-default evo-action-menu-text"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
        >
          {buttonText}
          <svg
            className="evo-action-menu-arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      ) : (
        <button
          type="button"
          className="evo-action-menu-btn"
          aria-label={label}
          title={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            {[5, 12, 19].map((p) =>
              horizontal ? (
                <circle key={p} cx={p} cy="12" r="2" />
              ) : (
                <circle key={p} cx="12" cy={p} r="2" />
              ),
            )}
          </svg>
        </button>
      )}
      {open && (
        <div className="evo-action-menu-list" role="menu">
          {items.map((item, idx) => (
            <Fragment key={item.id}>
              {idx > 0 &&
                !(item.group && item.group === items[idx - 1].group) && (
                  <div role="separator" className="evo-action-menu-sep" />
                )}
              {item.items?.length ? (
                <div
                  className="evo-action-menu-sub"
                  onMouseEnter={() => setSub(item.id)}
                  onMouseLeave={() => setSub(null)}
                >
                  <button
                    type="button"
                    role="menuitem"
                    aria-haspopup="menu"
                    aria-expanded={sub === item.id}
                    onClick={() => setSub(sub === item.id ? null : item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                        setSub(item.id);
                      }
                    }}
                  >
                    {item.label}
                    <svg
                      className="evo-action-menu-arrow"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                  {sub === item.id && (
                    <div
                      className="evo-action-menu-list evo-action-menu-sublist"
                      role="menu"
                      aria-label={item.label}
                    >
                      {item.items.map((si) => (
                        <button
                          key={si.id}
                          type="button"
                          role="menuitem"
                          className={classnames({ danger: si.danger })}
                          onClick={() => {
                            close();
                            si.onClick?.();
                          }}
                        >
                          {si.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  className={classnames({ danger: item.danger })}
                  onClick={() => {
                    close();
                    item.onClick?.();
                  }}
                >
                  {item.label}
                </button>
              )}
            </Fragment>
          ))}
        </div>
      )}
    </span>
  );
};

export default ActionMenu;
