// Visibility of a record: who can see it (private, managed, public)
// - Browse: a badge w/ icon; Edit: a 3-way toggle w/ icons (only for the owner and admins)
// https://github.com/evoluteur/metamorphe
import { memo, type ReactElement } from "react";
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

const icons: Record<VisibilityValue, ReactElement> = {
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
  /** Toggle (Edit view) instead of a badge */
  editable?: boolean;
  /** Only the owner (or admins) can change it */
  canChange?: boolean;
  onChange?: (value: VisibilityValue) => void;
}

const Visibility = memo(
  ({ value, editable, canChange, onChange }: VisibilityProps) => {
    const v = value || "private";
    const help = canChange ? i18n[v + "Help"] : i18n.onlyOwner;
    if (editable) {
      return (
        <div className="evo-visibility" data-testid="visibility">
          <div
            id="evo-visibility"
            className="evo-visibility-toggle"
            role="radiogroup"
            aria-label={i18n.label}
            title={help}
          >
            {visibilities.map((x) => (
              <button
                key={x}
                type="button"
                role="radio"
                aria-checked={x === v}
                aria-label={i18n[x]}
                title={i18n[x]}
                disabled={!canChange}
                className={classnames(x, { active: x === v })}
                onClick={() => x !== v && onChange?.(x)}
              >
                {icons[x]}
                <span>{i18n[x]}</span>
              </button>
            ))}
          </div>
          <span className="evo-visibility-help">{help}</span>
        </div>
      );
    }
    return (
      <div className="evo-visibility" data-testid="visibility">
        <span
          className={classnames("evo-visibility-badge", v)}
          title={i18n[v + "Help"]}
        >
          {icons[v]}
          {i18n[v]}
        </span>
      </div>
    );
  },
);

export default Visibility;
