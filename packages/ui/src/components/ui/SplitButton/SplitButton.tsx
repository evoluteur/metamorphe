// Split button to pick one of a few options (ex: type of a graph, view of a
// list): the icon of the current option (a click switches to the next one)
// and a caret w/ the menu of the options (icon and label).
// (c) 2026 Olivier Giulieri

import { Fragment, useEffect, useRef, useState } from "react";
import classnames from "classnames";
import Icon from "components/ui/Icon/Icon";
import { i18n_actions } from "i18n/i18n";

import "./SplitButton.scss";

export interface SplitButtonOption {
  id: string;
  label: string;
  /** Name of the icon (default: the id) */
  icon?: string;
  /** Line after this option in the menu (groups of options) */
  separatorAfter?: boolean;
}

export interface SplitButtonProps {
  options: SplitButtonOption[];
  /** Id of the current option */
  value: string;
  /** Id of the option a click on the icon switches to (default: the next one) */
  next?: string;
  onSelect: (id: string) => void;
  /** Accessible name of the caret (menu of the options) */
  label: string;
  /** Size: "small" (ex: in a graph card) or "medium" (ex: page header) */
  size?: "small" | "medium";
  className?: string;
}

const SplitButton = ({
  options,
  value,
  next: nextId,
  onSelect,
  label,
  size = "small",
  className,
}: SplitButtonProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // - close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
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

  const idx = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );
  const cur = options[idx];
  const next =
    options.find((o) => o.id === nextId && o.id !== value) ||
    options[(idx + 1) % options.length];
  if (!cur) return null;
  return (
    <div
      className={classnames("evo-split-button", "size-" + size, className)}
      ref={ref}
    >
      <button
        type="button"
        className="evo-split-main"
        aria-label={cur.label}
        title={i18n_actions.switchTo.replace("{0}", next.label)}
        onClick={() => onSelect(next.id)}
      >
        <Icon name={cur.icon || cur.id} theme="none" />
      </button>
      <button
        type="button"
        className="evo-split-caret"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="chevron-down" theme="none" />
      </button>
      {open && (
        <div className="evo-split-menu" role="menu" aria-label={label}>
          {options.map((o, i) => (
            <Fragment key={o.id}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={o.id === cur.id}
                className={o.id === cur.id ? "active" : undefined}
                onClick={() => {
                  setOpen(false);
                  if (o.id !== cur.id) onSelect(o.id);
                }}
              >
                <Icon name={o.icon || o.id} theme="none" />
                {o.label}
              </button>
              {o.separatorAfter && i < options.length - 1 && (
                <hr className="evo-split-sep" />
              )}
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export default SplitButton;
