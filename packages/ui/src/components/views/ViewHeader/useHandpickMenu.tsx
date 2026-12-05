// Menu item "Handpick" of the Browse and Edit views (editors):
// a sub-menu of the handpicks of the object, and "New list" (a
// right panel w/ its name and description). The record is added as an item
// of the handpick (model "handpick_item"), at the end of the list.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { i18n_actions, i18n_handpick as i18n } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { useMany } from "dao/queries";
import { getMany, insertOne } from "dao/dao";
import Drawer from "components/ui/Drawer/Drawer";
import type { ActionMenuItem } from "components/ui/ActionMenu/ActionMenu";
import type { RecordData } from "types/model";

const listEntity = "handpick";
const itemEntity = "handpick_item";

// - add records to a handpick (each one once), at the end of its items
export const addManyToHandpick = async (
  handpickId: string | number,
  recordIds: string[],
): Promise<{ added: number; already: number }> => {
  const items = await getMany(itemEntity, {
    handpick: "in." + handpickId,
    pageSize: 1000,
  });
  const rows = items.rows || [];
  const inList = new Set(rows.map((r) => String(r.record_id)));
  let last = Math.max(0, ...rows.map((r) => Number(r.position) || 0));
  let added = 0;
  let already = 0;
  for (const id of recordIds) {
    if (inList.has(String(id))) {
      already++;
      continue;
    }
    last++;
    await insertOne(itemEntity, {
      handpick: handpickId,
      record_id: Number(id),
      position: last,
    });
    inList.add(String(id));
    added++;
  }
  return { added, already };
};

// - add a record to a handpick (once), at the end of its items
export const addToHandpick = async (
  handpickId: string | number,
  recordId: string,
): Promise<"added" | "already"> =>
  (await addManyToHandpick(handpickId, [recordId])).added ? "added" : "already";

const NewHandpick = ({
  entity,
  recordIds,
  onDone,
  onClose,
}: {
  entity: string;
  recordIds: string[];
  onDone: () => void;
  onClose: () => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async (evt: FormEvent) => {
    evt.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const list = await insertOne(listEntity, {
        name: name.trim(),
        description: description.trim() || null,
        entity,
      });
      await addManyToHandpick(String(list.id), recordIds);
      toast.success(i18n.added.replace("{0}", name.trim()));
      onDone();
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <Drawer isOpen onClose={onClose} title={i18n.newList} width={420}>
      <form className="evo-add-selection" onSubmit={onSave}>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-handpick-name">{i18n.name}</label>
          <input
            id="evo-handpick-name"
            type="text"
            className="form-control"
            value={name}
            maxLength={200}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-handpick-desc">{i18n.description}</label>
          <textarea
            id="evo-handpick-desc"
            className="form-control"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-buttons">
          <button type="button" className="btn btn-default" onClick={onClose}>
            {i18n_actions.cancel}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!name.trim() || saving}
          >
            {i18n_actions.save}
          </button>
        </div>
      </form>
    </Drawer>
  );
};

/** Handpick menu items of any record of the object (ex: rows of a list),
 *  or of several records (ex: rows checked in the list) */
export const useHandpicks = (
  entity: string,
  enabled: boolean,
): {
  itemFor: (recordId: string | number) => ActionMenuItem | null;
  itemForMany: (recordIds: string[]) => ActionMenuItem | null;
  dialog: ReactNode;
} => {
  const queryClient = useQueryClient();
  // - records of "New list" (its side panel)
  const [newListFor, setNewListFor] = useState<string[] | null>(null);
  const on =
    enabled &&
    entity !== listEntity &&
    entity !== itemEntity &&
    !!getModel(listEntity) &&
    !!getModel(itemEntity);
  const { data } = useMany(on ? listEntity : "", {
    entity: "eq." + entity,
    order: "name.asc",
    pageSize: 100,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["evol", itemEntity] });
    queryClient.invalidateQueries({ queryKey: ["evol", listEntity] });
  };
  const add = async (list: RecordData, recordIds: string[]) => {
    const name = String(list.name ?? list.id);
    try {
      const r = await addManyToHandpick(String(list.id), recordIds);
      if (!r.added) {
        toast.info(i18n.already.replace("{0}", name));
      } else {
        toast.success(i18n.added.replace("{0}", name));
        refresh();
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const itemForMany = (recordIds: string[]): ActionMenuItem | null => {
    const rids = recordIds.map(String).filter((id) => id && id !== "0");
    if (!on || !rids.length) return null;
    return {
      id: "handpick",
      label: i18n.addTo,
      items: [
        ...(data?.rows || []).map((l) => ({
          id: "h" + l.id,
          label: String(l.name ?? l.id),
          onClick: () => add(l, rids),
        })),
        {
          id: "new",
          label: i18n.newListItem,
          separator: true,
          onClick: () => setNewListFor(rids),
        },
      ],
    };
  };
  const itemFor = (recordId: string | number): ActionMenuItem | null =>
    itemForMany([String(recordId ?? "")]);
  const dialog =
    on && newListFor ? (
      <NewHandpick
        entity={entity}
        recordIds={newListFor}
        onDone={refresh}
        onClose={() => setNewListFor(null)}
      />
    ) : null;
  return { itemFor, itemForMany, dialog };
};

/** Handpick menu item of one record (Browse and Edit) */
export const useHandpickMenu = (
  entity: string,
  recordId: string | null,
  enabled: boolean,
): { item: ActionMenuItem | null; dialog: ReactNode } => {
  const { itemFor, dialog } = useHandpicks(entity, enabled && !!recordId);
  return { item: recordId ? itemFor(recordId) : null, dialog };
};
