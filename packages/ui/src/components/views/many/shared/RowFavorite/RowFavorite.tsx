// Star at the beginning of a row of the List view: the record is a favorite
// of the user (from the list: "_favorite"); a click adds or removes it.

import { useState } from "react";
import { toast } from "react-toastify";
import classnames from "classnames";
import { useSetFavorite } from "dao/queries";
import { i18n_favorites } from "i18n/i18n";
import type { RecordId } from "types/api";

import "./RowFavorite.scss";

export interface RowFavoriteProps {
  entity: string;
  id: RecordId;
  /** Favorite (as in the list) */
  value: boolean;
}

const RowFavorite = ({ entity, id, value }: RowFavoriteProps) => {
  const setFavorite = useSetFavorite(entity, id);
  // - changed here, kept w/ the value it came from (reset when the list
  //   is fetched again)
  const [changed, setChanged] = useState<{
    source: boolean;
    value: boolean;
  } | null>(null);
  const favorite = changed?.source === value ? changed.value : value;
  const label = favorite ? i18n_favorites.remove : i18n_favorites.add;
  return (
    <button
      type="button"
      className={classnames("evo-row-favorite", { active: favorite })}
      aria-label={label}
      aria-pressed={favorite}
      title={label}
      disabled={setFavorite.isPending}
      onClick={() =>
        setFavorite.mutate(!favorite, {
          onSuccess: (v) => setChanged({ source: value, value: v }),
          onError: (err) => toast.error(err.message),
        })
      }
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </svg>
    </button>
  );
};

export default RowFavorite;
