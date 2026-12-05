// Vertical ellipsis button (⋮) w/ a menu of actions (and sub-menus)
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import classnames from "classnames";
import Icon from "components/ui/Icon/Icon";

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
  /** Item of a sub-menu w/ a separator above it */
  separator?: boolean;
  /** A row of icons (ex: views) instead of a label (label: of the row) */
  icons?: {
    id: string;
    label: string;
    icon: string;
    onClick: () => void;
    className?: string;
  }[];
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Accessible name of the button */
  label: string;
  /** Text button (w/ this text and a chevron) instead of the ⋮ icon */
  buttonText?: string;
  /** Icon ⋯ (horizontal) instead of ⋮ */
  horizontal?: boolean;
  /** Icon of the button instead of ⋮ (ex: an svg) */
  icon?: ReactNode;
  /** Side the menu is aligned to (default: "right", it opens to the left) */
  align?: "left" | "right";
  /** Opens above the button (ex: in a bar at the bottom of the page) */
  up?: boolean;
}

// - bottom of the area where a menu can show: the window, or a container
//   which clips it (ex: a table which scrolls sideways clips at the bottom too)
const visibleBottom = (el: HTMLElement): number => {
  let bottom = window.innerHeight;
  for (
    let p = el.parentElement;
    p && p !== document.body;
    p = p.parentElement
  ) {
    const cs = getComputedStyle(p);
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
      bottom = Math.min(bottom, p.getBoundingClientRect().bottom);
    }
  }
  return bottom;
};

// - a list of items (the menu, or a sub-menu, at any depth)
const MenuList = ({
  items,
  close,
  top = false,
  label,
  className,
}: {
  items: ActionMenuItem[];
  close: () => void;
  /** The menu itself (separators by group), not a sub-menu */
  top?: boolean;
  label?: string;
  className?: string;
}) => {
  // - id of the open sub-menu
  const [sub, setSub] = useState<string | null>(null);
  return (
    <div
      className={classnames("evo-action-menu-list", className)}
      role="menu"
      aria-label={label}
    >
      {items.map((item, idx) => (
        <Fragment key={item.id}>
          {idx > 0 &&
            (top
              ? !(item.group && item.group === items[idx - 1].group)
              : item.separator) && (
              <div role="separator" className="evo-action-menu-sep" />
            )}
          {item.icons?.length ? (
            // - row of icons (each one an action, its label as tooltip)
            <div
              className="evo-action-menu-icons"
              role="group"
              aria-label={item.label}
            >
              {item.icons.map((ic) => (
                <button
                  key={ic.id}
                  type="button"
                  role="menuitem"
                  className={ic.className}
                  aria-label={ic.label}
                  title={ic.label}
                  onClick={() => {
                    close();
                    ic.onClick();
                  }}
                >
                  <Icon name={ic.icon} theme="none" />
                </button>
              ))}
            </div>
          ) : item.items?.length ? (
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
                // - opens (it may be open already by the hover of the mouse)
                onClick={() => setSub(item.id)}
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
                <MenuList
                  items={item.items}
                  close={close}
                  label={item.label}
                  className={classnames("evo-action-menu-sublist", {
                    // - long sub-menus scroll (not w/ sub-menus: clipped)
                    "evo-action-menu-scroll": !item.items.some(
                      (i) => i.items?.length,
                    ),
                  })}
                />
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
  );
};

const ActionMenu = ({
  items,
  label,
  buttonText,
  horizontal = false,
  align = "right",
  icon,
  up = false,
}: ActionMenuProps) => {
  const [open, setOpen] = useState(false);
  // - opens above the button: no room below it (cut off at the bottom)
  const [flip, setFlip] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  const close = () => {
    setOpen(false);
    setFlip(false);
  };

  // - room below the button? (measured once the menu is shown)
  useLayoutEffect(() => {
    if (!open || up || !ref.current) return;
    const list = ref.current.querySelector<HTMLElement>(
      ":scope > .evo-action-menu-list",
    );
    if (!list) return;
    const r = list.getBoundingClientRect();
    const btn = ref.current.getBoundingClientRect();
    // - only if there is more room above
    if (r.bottom > visibleBottom(ref.current) && btn.top > r.height) {
      setFlip(true);
    }
  }, [open, up]);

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
    <span
      className={classnames("evo-action-menu", {
        "evo-action-menu-left": align === "left",
        "evo-action-menu-up": up || flip,
      })}
      ref={ref}
    >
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
          {icon || (
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              {[5, 12, 19].map((p) =>
                horizontal ? (
                  <circle key={p} cx={p} cy="12" r="2" />
                ) : (
                  <circle key={p} cx="12" cy={p} r="2" />
                ),
              )}
            </svg>
          )}
        </button>
      )}
      {open && <MenuList items={items} close={close} top />}
    </span>
  );
};

export default ActionMenu;
