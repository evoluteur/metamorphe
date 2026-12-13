// Visibility of a record: who can see it (private, managed, public)
// - Browse: a pill w/ icon; Edit: the pill as a split button, w/ a dropdown
//   of the other values (only for the owner and admins)
// https://github.com/evoluteur/metamorphe
import { memo, useEffect, useRef, useState, type ReactElement } from "react";
import classnames from "classnames";
import { i18n_visibility as i18n } from "i18n/i18n";
import type { Visibility as VisibilityValue } from "types/model";

import "./Visibility.scss";

export const visibilities: VisibilityValue[] = ["private", "managed", "public"];

const svgProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const visibilityIcons: Record<VisibilityValue, ReactElement> = {
  // padlock
  private: (
    <svg {...svgProps}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  ),
  // people
  managed: (
    <svg {...svgProps}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
      <path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
    </svg>
  ),
  // globe
  public: (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" />
    </svg>
  ),
};

export interface VisibilityProps {
  value?: VisibilityValue | null;
  /** Edit view: the pill w/ a dropdown to change it */
  editable?: boolean;
  /** Only the owner (or admins) can change it */
  canChange?: boolean;
  onChange?: (value: VisibilityValue) => void;
  /** Other help texts (ex: for apps): privateHelp, onlyOwner... */
  texts?: Record<string, string>;
}

const icons = visibilityIcons;

const caret = (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path
      d="M1.5 3.5 5 7l3.5-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    />
  </svg>
);

// - Edit: the pill, and a dropdown w/ the other values
const VisibilityPicker = ({
  value,
  onChange,
  t,
}: {
  value: VisibilityValue;
  onChange?: (value: VisibilityValue) => void;
  t: Record<string, string>;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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
    <div
      id="evo-visibility"
      className={classnames("evo-visibility-split", value, { open })}
      ref={ref}
    >
      <button
        type="button"
        className="evo-visibility-main"
        title={t[value + "Help"]}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {icons[value]}
        {t[value]}
      </button>
      <button
        type="button"
        className="evo-visibility-caret"
        aria-label={t.change}
        title={t.change}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {caret}
      </button>
      {open && (
        <div className="evo-visibility-menu" role="menu" aria-label={t.label}>
          {visibilities
            .filter((x) => x !== value)
            .map((x) => (
              <button
                key={x}
                type="button"
                role="menuitem"
                className={x}
                onClick={() => {
                  setOpen(false);
                  onChange?.(x);
                }}
              >
                <span className="evo-visibility-item">
                  {icons[x]}
                  {t[x]}
                </span>
                <small>{t[x + "Help"]}</small>
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

const Visibility = memo(
  ({ value, editable, canChange, onChange, texts }: VisibilityProps) => {
    const v = value || "private";
    const t = texts ? { ...i18n, ...texts } : i18n;
    if (editable && canChange) {
      return (
        <div className="evo-visibility" data-testid="visibility">
          <VisibilityPicker value={v} onChange={onChange} t={t} />
        </div>
      );
    }
    return (
      <div className="evo-visibility" data-testid="visibility">
        <span
          className={classnames("evo-visibility-badge", v)}
          title={editable ? t.onlyOwner : t[v + "Help"]}
        >
          {icons[v]}
          {t[v]}
        </span>
      </div>
    );
  },
);

export default Visibility;
