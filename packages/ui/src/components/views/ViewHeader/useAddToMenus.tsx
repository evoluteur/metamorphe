// Menu items of the "addTo" actions of a model (Browse and Edit, editors):
// ex: "Add to playlist" on a track, w/ a sub-menu of the playlists. A click
// creates a record in the link model (ex: "playlist_track": playlist, track
// and position), once per list.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useQueries, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { i18n_actions } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { queryKeys } from "dao/queries";
import { getMany, insertOne } from "dao/dao";
import type { ActionMenuItem } from "components/ui/ActionMenu/ActionMenu";
import type { ModelAction, RecordData } from "types/model";
import type { ManyQueryOptions } from "types/api";

// - model of the lists of an action (ex: "playlist"), if the action is valid
const listEntityOf = (a: ModelAction): string | undefined => {
  const link = getModel(a.object);
  return link?.fieldsH?.[a.target]?.object || undefined;
};

// - add the record to a list (once), at the end (w/ "order")
export const addToList = async (
  a: ModelAction,
  listId: string | number,
  recordId: string,
): Promise<"added" | "already"> => {
  const found = await getMany(a.object, {
    [a.target]: "in." + listId,
    [a.field]: "in." + recordId,
    pageSize: 1,
  });
  if (found.rows?.length) return "already";
  const data: Record<string, unknown> = {
    [a.target]: listId,
    [a.field]: Number(recordId),
  };
  if (a.order) {
    const last = await getMany(a.object, {
      [a.target]: "in." + listId,
      order: a.order + ".desc",
      pageSize: 1,
    });
    data[a.order] = (Number(last.rows?.[0]?.[a.order]) || 0) + 1;
  }
  await insertOne(a.object, data);
  return "added";
};

export const useAddToMenus = (
  entity: string,
  recordId: string | null,
  enabled: boolean,
): ActionMenuItem[] => {
  const queryClient = useQueryClient();
  const on = enabled && !!recordId && recordId !== "0";
  const actions = (getModel(entity)?.actions || []).filter(
    (a) => a.type === "addTo" && !!getModel(a.object) && !!listEntityOf(a),
  );
  // - the lists of each action (ex: the playlists), by their title
  const lists = useQueries({
    queries: actions.map((a) => {
      const le = listEntityOf(a) as string;
      const opts: ManyQueryOptions = {
        order: (getModel(le)?.titleField || "id") + ".asc",
        pageSize: 100,
      };
      return {
        queryKey: queryKeys.many(le, opts),
        queryFn: ({ signal }: { signal: AbortSignal }) =>
          getMany(le, opts, signal),
        enabled: on,
      };
    }),
  });
  if (!on || !recordId) return [];

  return actions.map((a, idx) => {
    const le = listEntityOf(a) as string;
    const titleField = getModel(le)?.titleField || "name";
    const title = (r: RecordData) => String(r[titleField] ?? r.name ?? r.id);
    const add = async (list: RecordData) => {
      const name = title(list);
      try {
        const r = await addToList(a, String(list.id), recordId);
        if (r === "already") {
          toast.info(i18n_actions.alreadyIn.replace("{0}", name));
        } else {
          toast.success(i18n_actions.addedTo.replace("{0}", name));
          queryClient.invalidateQueries({ queryKey: ["evol", a.object] });
          queryClient.invalidateQueries({ queryKey: ["evol", le] });
        }
      } catch (err) {
        toast.error((err as Error).message);
      }
    };
    const rows = lists[idx]?.data?.rows || [];
    return {
      id: "addTo-" + a.id,
      label: a.label,
      items: rows.length
        ? rows.map((l) => ({
            id: "l" + l.id,
            label: title(l),
            onClick: () => add(l),
          }))
        : [{ id: "none", label: i18n_actions.noLists, onClick: () => {} }],
    };
  });
};
