// Favorites of the user, at the top of the menu of the apps.
// Favorites are records of the model "favorite" (private to each user):
// "entity" is the object, "record_id" the record, "title" its title.
import { useMany } from "dao/queries";
import { getModel } from "utils/moMa";

// - number of favorites shown in the menu ("All favorites" for the others)
export const maxFavorites = 6;

export interface NavFavorite {
  id: string;
  entity: string;
  recordId: string;
  title: string;
  icon: string | undefined;
}

// - only if the model "favorite" is there (it is in the database)
export const useNavFavorites = (enabled: boolean, pageSize = maxFavorites) => {
  const on = enabled && !!getModel("favorite");
  const { data } = useMany(on ? "favorite" : "", {
    order: "title.asc",
    pageSize,
  });
  const favorites: NavFavorite[] = on
    ? (data?.rows || [])
        .map((r) => ({
          id: String(r.id),
          entity: String(r.entity ?? ""),
          recordId: String(r.record_id ?? ""),
          title: String(r.title || r.record_id || ""),
          icon: getModel(String(r.entity ?? ""))?.icon,
        }))
        // - favorites of models that are gone (or not visible) are skipped
        .filter((f) => !!getModel(f.entity))
    : [];
  return { favorites, total: on ? data?.fullCount || 0 : 0 };
};
