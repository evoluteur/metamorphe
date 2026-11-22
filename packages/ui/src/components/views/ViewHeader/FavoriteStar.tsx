// Star next to the title of a record: adds it to the favorites of the user
// (or removes it). Hidden when favorites are not available (no table, error).
import { toast } from "react-toastify";
import classnames from "classnames";
import { useFavorite, useSetFavorite } from "dao/queries";
import { i18n_favorites } from "i18n/i18n";
import { useSession } from "utils/session";

export interface FavoriteStarProps {
  entity: string;
  id: string;
}

const FavoriteStar = ({ entity, id }: FavoriteStarProps) => {
  const session = useSession();
  // - favorites are per user: not for visitors who are not logged in
  const enabled = !session.authEnabled || !!session.user;
  const { data: favorite, isError } = useFavorite(entity, id, enabled);
  const setFavorite = useSetFavorite(entity, id);
  if (!enabled || isError || favorite === undefined) {
    return null;
  }
  const label = favorite ? i18n_favorites.remove : i18n_favorites.add;
  return (
    <button
      type="button"
      className={classnames("title-favorite", { active: favorite })}
      aria-label={label}
      aria-pressed={favorite}
      title={label}
      disabled={setFavorite.isPending}
      onClick={() =>
        setFavorite.mutate(!favorite, {
          onError: (err) => toast.error(err.message),
        })
      }
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </svg>
    </button>
  );
};

export default FavoriteStar;
