// Evolutility-UI-React :: /views/many/shared/SelectionBar/useFavoriteSelection.ts

// Star of the SelectionBar: adds the rows checked to the favorites of the
// user, or removes them when they all are. Only when the list tells which
// records are favorites ("_favorite": logged-in users).

// (c) 2026 Olivier Giulieri

import { toast } from "react-toastify";
import { useSetFavorites } from "dao/queries";
import type { RecordData } from "types/model";

export interface FavoriteSelection {
  /** All the rows checked are favorites */
  on: boolean;
  pending: boolean;
  onToggle: () => void;
}

export const useFavoriteSelection = (
  entity: string,
  picked: RecordData[],
): FavoriteSelection | null => {
  const setFavorites = useSetFavorites(entity);
  if (!picked.some((d) => d._favorite !== undefined)) return null;
  const on = picked.every((d) => !!d._favorite);
  return {
    on,
    pending: setFavorites.isPending,
    onToggle: () =>
      setFavorites.mutate(
        { ids: picked.map((d) => d.id!), favorite: !on },
        { onError: (err) => toast.error(err.message) },
      ),
  };
};

export default useFavoriteSelection;
