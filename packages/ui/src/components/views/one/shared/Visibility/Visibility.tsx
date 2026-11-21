// Visibility of a record: who can see it (private, managed, public)
// - Browse: a badge; Edit: a dropdown (only for the owner and admins)
// https://github.com/evoluteur/metamorphe
import { memo, type ChangeEvent } from "react";
import classnames from "classnames";
import { i18n_visibility as i18n } from "i18n/i18n";
import type { Visibility as VisibilityValue } from "types/model";

import "./Visibility.scss";

export const visibilities: VisibilityValue[] = ["private", "managed", "public"];

export interface VisibilityProps {
  value?: VisibilityValue | null;
  /** Dropdown (Edit view) instead of a badge */
  editable?: boolean;
  /** Only the owner (or admins) can change it */
  canChange?: boolean;
  onChange?: (value: VisibilityValue) => void;
}

const Visibility = memo(
  ({ value, editable, canChange, onChange }: VisibilityProps) => {
    const v = value || "private";
    const help = i18n[v + "Help"];
    if (editable) {
      return (
        <div className="evo-visibility" data-testid="visibility">
          <label htmlFor="evo-visibility">{i18n.label}</label>
          <select
            id="evo-visibility"
            value={v}
            disabled={!canChange}
            title={canChange ? help : i18n.onlyOwner}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              onChange?.(e.target.value as VisibilityValue)
            }
          >
            {visibilities.map((x) => (
              <option key={x} value={x}>
                {i18n[x]}
              </option>
            ))}
          </select>
          <span className="evo-visibility-help">
            {canChange ? help : i18n.onlyOwner}
          </span>
        </div>
      );
    }
    return (
      <div className="evo-visibility" data-testid="visibility">
        <span className={classnames("evo-visibility-badge", v)} title={help}>
          {i18n[v]}
        </span>
      </div>
    );
  },
);

export default Visibility;
