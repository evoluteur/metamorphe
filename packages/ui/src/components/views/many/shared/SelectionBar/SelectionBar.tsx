// Evolutility-UI-React :: /views/many/shared/SelectionBar.tsx

// Floating bar at the bottom of the page when rows are checked (List view):
// the number of rows, "Favorite" (star), "Handpick" (sub-menu of the handpicks), the "addTo"
// actions of the model (ex: "Add to playlist"), "Delete"
// (same actions as the menu of a row), "Compare" (2 to 5 rows), the custom
// views of a few records (2 to 10 rows), and "x" to clear the selection.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import Icon from "components/ui/Icon/Icon";
import classnames from "classnames";
import {
  i18n_actions,
  i18n_compare,
  i18n_favorites,
  i18n_handpick,
  i18n_msg,
} from "i18n/i18n";
import type { FavoriteSelection } from "./useFavoriteSelection";

import "./SelectionBar.scss";

export interface SelectionBarProps {
  /** Number of rows checked */
  count: number;
  /** "Handpick" item (its sub-menu: the handpicks), null: no button */
  handpick: ActionMenuItem | null;
  /** "addTo" actions (ex: "Add to playlist", its sub-menu: the playlists) */
  addTo?: ActionMenuItem[];
  onDelete: () => void;
  onClear: () => void;
  /** Compares the rows (Compare view), null: no button */
  onCompare?: (() => void) | null;
  /** Most rows to compare (the button is disabled above) */
  compareMax?: number;
  /** Star: adds the rows to the favorites (or removes them), null: none */
  favorite?: FavoriteSelection | null;
  /** Custom views of a few records (Handful) for the rows checked */
  views?: ActionMenuItem[];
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
  addTo = [],
  onDelete,
  onClear,
  onCompare = null,
  compareMax = 5,
  favorite = null,
  views = [],
}: SelectionBarProps) => (
  <div
    className="evo-selection-bar noprint"
    role="toolbar"
    aria-label={i18n_msg.selectedN.replace("{0}", String(count))}
  >
    <span className="evo-selection-count">
      {i18n_msg.selectedN.replace("{0}", String(count))}
    </span>
    {onCompare && (
      <button
        type="button"
        className="evo-selection-btn"
        title={
          count > compareMax
            ? i18n_compare.compareMax.replace("{0}", String(compareMax))
            : i18n_compare.compare
        }
        aria-label={i18n_compare.compare}
        disabled={count < 2 || count > compareMax}
        onClick={onCompare}
      >
        <Icon name="compare" theme="none" />
      </button>
    )}
    {views.length > 0 && (
      <ActionMenu
        label={i18n_actions.customViews}
        icon={<Icon name="browse" theme="none" />}
        items={views}
        up
      />
    )}
    {favorite && (
      <button
        type="button"
        className={classnames("evo-selection-btn evo-selection-favorite", {
          active: favorite.on,
        })}
        title={favorite.on ? i18n_favorites.remove : i18n_favorites.add}
        aria-label={favorite.on ? i18n_favorites.remove : i18n_favorites.add}
        aria-pressed={favorite.on}
        disabled={favorite.pending}
        onClick={favorite.onToggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      </button>
    )}
    {handpick?.items && (
      <ActionMenu
        label={i18n_handpick.addTo}
        icon={pinIcon}
        items={handpick.items}
        up
      />
    )}
    {addTo.length > 0 && (
      // - one action: its lists in the menu, else a sub-menu each
      <ActionMenu
        label={addTo.length === 1 ? addTo[0].label : i18n_actions.addTo}
        icon={<Icon name="add2" theme="none" />}
        items={addTo.length === 1 ? addTo[0].items || [] : addTo}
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
