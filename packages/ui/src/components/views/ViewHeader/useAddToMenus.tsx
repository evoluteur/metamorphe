// Menu items of the "addTo" actions of a model: ex: "Add to playlist" on a
// track, w/ a sub-menu of the playlists. A click creates a record in the
// link model (ex: "playlist_track": playlist, track and position), once per
// list. For a record (Browse, Edit, a row of a list or of a collection) or
// several (the rows checked in a list). The value added is the record, or
// its field "from" (ex: the track of a playlist track).
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { i18n_actions } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { queryKeys } from "dao/queries";
import { getMany, getOne, insertOne } from "dao/dao";
import type { ActionMenuItem } from "components/ui/ActionMenu/ActionMenu";
import type { ModelAction, RecordData } from "types/model";
import type { ManyQueryOptions } from "types/api";

// - model of the lists of an action (ex: "playlist"), if the action is valid
const listEntityOf = (a: ModelAction): string | undefined => {
  const link = getModel(a.object);
  return link?.fieldsH?.[a.target]?.object || undefined;
};

// - id of a value (a lov: { id, name }, or the id itself)
const idOf = (v: unknown): string =>
  String(
    (v !== null && typeof v === "object" ? (v as { id?: unknown }).id : v) ??
      "",
  );

// - id added for a record: the record itself, or its field "from"
export const addedId = (a: ModelAction, d: RecordData): string => {
  const id = idOf(a.from ? d[a.from] : d.id);
  return id === "0" ? "" : id;
};

// - add records (ids) to a list, each once, at the end (w/ "order")
export const addManyToList = async (
  a: ModelAction,
  listId: string | number,
  ids: string[],
): Promise<{ added: number; already: number }> => {
  const todo = [...new Set(ids.filter(Boolean))];
  if (!todo.length) return { added: 0, already: 0 };
  const found = await getMany(a.object, {
    [a.target]: "in." + listId,
    [a.field]: "in." + todo.join(","),
    pageSize: todo.length,
  });
  const inList = new Set((found.rows || []).map((r) => idOf(r[a.field])));
  let last = 0;
  if (a.order) {
    const rows = await getMany(a.object, {
      [a.target]: "in." + listId,
      order: a.order + ".desc",
      pageSize: 1,
    });
    last = Number(rows.rows?.[0]?.[a.order]) || 0;
  }
  let added = 0;
  for (const id of todo) {
    if (inList.has(id)) continue;
    const data: Record<string, unknown> = {
      [a.target]: listId,
      [a.field]: Number(id),
    };
    if (a.order) data[a.order] = ++last;
    await insertOne(a.object, data);
    added++;
  }
  return { added, already: todo.length - added };
};

// - add a record to a list (once), at the end (w/ "order")
export const addToList = async (
  a: ModelAction,
  listId: string | number,
  recordId: string,
): Promise<"added" | "already"> =>
  (await addManyToList(a, listId, [recordId])).added ? "added" : "already";

/** "addTo" items for any records of the object (rows, checked rows...) */
export const useAddTo = (
  entity: string,
  enabled: boolean,
): {
  /** The actions w/ a "from" field (they need this field in the records) */
  needsRecord: boolean;
  itemsFor: (records: RecordData[]) => ActionMenuItem[];
} => {
  const queryClient = useQueryClient();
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
        enabled,
      };
    }),
  });

  const itemsFor = (records: RecordData[]): ActionMenuItem[] => {
    if (!enabled) return [];
    return actions.flatMap((a, idx) => {
      const ids = records.map((d) => addedId(a, d)).filter(Boolean);
      if (!ids.length) return [];
      const le = listEntityOf(a) as string;
      const titleField = getModel(le)?.titleField || "name";
      const title = (r: RecordData) => String(r[titleField] ?? r.name ?? r.id);
      const add = async (list: RecordData) => {
        const name = title(list);
        try {
          const r = await addManyToList(a, String(list.id), ids);
          if (!r.added) {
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
      return [
        {
          id: "addTo-" + a.id,
          label: a.label,
          items: rows.length
            ? rows.map((l) => ({
                id: "l" + l.id,
                label: title(l),
                onClick: () => add(l),
              }))
            : [{ id: "none", label: i18n_actions.noLists, onClick: () => {} }],
        },
      ];
    });
  };
  return { needsRecord: actions.some((a) => !!a.from), itemsFor };
};

/** "addTo" items of one record (Browse and Edit) */
export const useAddToMenus = (
  entity: string,
  recordId: string | null,
  enabled: boolean,
): ActionMenuItem[] => {
  const on = enabled && !!recordId && recordId !== "0";
  const { needsRecord, itemsFor } = useAddTo(entity, on);
  // - the record (its "from" fields), from the cache of the view
  const { data: record } = useQuery({
    queryKey: queryKeys.one(entity, recordId || ""),
    queryFn: ({ signal }) => getOne(entity, recordId || "", signal),
    enabled: on && needsRecord,
  });
  if (!on || !recordId) return [];
  return itemsFor([record || ({ id: recordId } as unknown as RecordData)]);
};
