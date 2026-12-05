// Evolutility-UI-React :: /views/many/shared/SelectionBar.tsx

// Floating bar at the bottom of the page when rows are checked (List view):
// the number of rows, "Handpick" (sub-menu of the handpicks) and "Delete"
// (same actions as the menu of a row), and "x" to clear the selection.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import Icon from "components/ui/Icon/Icon";
import { i18n_actions, i18n_handpick, i18n_msg } from "i18n/i18n";

import "./SelectionBar.scss";

export interface SelectionBarProps {
  /** Number of rows checked */
  count: number;
  /** "Handpick" item (its sub-menu: the handpicks), null: no button */
  handpick: ActionMenuItem | null;
  onDelete: () => void;
  onClear: () => void;
}

// - pin (as the icon of the handpicks), in the color of the text
const pinIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M9 3h6l-1 5 3 3v2h-4l-1 8-1-8H7v-2l3-3z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

const SelectionBar = ({
  count,
  handpick,
  onDelete,
  onClear,
}: SelectionBarProps) => (
  <div
    className="evo-selection-bar noprint"
    role="toolbar"
    aria-label={i18n_msg.selectedN.replace("{0}", String(count))}
  >
    <span className="evo-selection-count">
      {i18n_msg.selectedN.replace("{0}", String(count))}
    </span>
    {handpick?.items && (
      <ActionMenu
        label={i18n_handpick.addTo}
        icon={pinIcon}
        items={handpick.items}
        up
      />
    )}
    <button
      type="button"
      className="evo-selection-btn evo-selection-delete"
      title={i18n_actions.delete1}
      aria-label={i18n_actions.delete1}
      onClick={onDelete}
    >
      <Icon name="delete" theme="none" />
    </button>
    <button
      type="button"
      className="evo-selection-btn"
      title={i18n_msg.clearSelection}
      aria-label={i18n_msg.clearSelection}
      onClick={onClear}
    >
      <Icon name="close" theme="none" />
    </button>
  </div>
);

export default SelectionBar;
