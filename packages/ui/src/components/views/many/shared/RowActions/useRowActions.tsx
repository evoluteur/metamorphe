// Menu of a row for the rows of the List and Cards views (edit in a side
// panel, handpick, "addTo" actions of the model, delete) and of the
// collections of the Edit view (edit, duplicate, "addTo" actions, delete).
import { useState, type ReactNode } from "react";
import { toast } from "react-toastify";
import {
  useDeleteCollecRow,
  useDeleteManyRows,
  useDuplicateCollecRow,
  useRefreshEntity,
} from "dao/queries";
import { i18n_actions, i18n_msg } from "i18n/i18n";
import { capitalize, evoPath, toRecordId } from "utils/format";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import Button from "components/ui/Button/Button";
import Drawer from "components/ui/Drawer/Drawer";
import Modal from "components/ui/Modal/Modal";
import One from "components/views/one/One";
import { useHandpicks } from "components/views/ViewHeader/useHandpickMenu";
import { useAddTo } from "components/views/ViewHeader/useAddToMenus";
import type { RecordData } from "types/model";

/**
 * @param entity objects of the rows
 * @param parentEntity object the rows belong to when they are in a collection
 *   (refreshed too), default: same as entity
 * @param enabled false: no menu
 */
export const useRowActions = (
  entity: string,
  parentEntity?: string,
  enabled = true,
) => {
  const model = getModel(entity);
  const parent = parentEntity || entity;
  const canWrite = useCan("editor");
  const show = enabled && canWrite && !!model && !model.readOnly;
  const deleteRow = useDeleteCollecRow(parent, entity);
  const deleteRows = useDeleteManyRows(parent, entity);
  const duplicateRow = useDuplicateCollecRow(parent, entity);
  const refresh = useRefreshEntity();
  const [toDelete, setToDelete] = useState<RecordData | null>(null);
  // - rows to delete (several rows checked in the list), then "onDone"
  const [toDeleteMany, setToDeleteMany] = useState<{
    rows: RecordData[];
    onDone?: () => void;
  } | null>(null);
  const [toEdit, setToEdit] = useState<RecordData | null>(null);
  // - new record (collections): its values filled in (ex: the parent)
  const [toAdd, setToAdd] = useState<{ prefill?: RecordData } | null>(null);
  const name = capitalize(model?.name || "");
  const plural = model?.namePlural || model?.name || "";
  // - "Handpick" (rows of the List and Cards views, not in collections)
  const handpicks = useHandpicks(entity, show && !parentEntity);
  // - "addTo" actions of the model (ex: "Add to playlist"), also in the
  //   collections (ex: the tracks of a playlist)
  const addTo = useAddTo(entity, show);

  const onDuplicate = (d: RecordData) =>
    duplicateRow.mutate(toRecordId(String(d.id)), {
      onSuccess: () =>
        toast.success(i18n_actions.duplicated.replace("{0}", name)),
      onError: (err) => toast.error(err.message),
    });

  const onDelete = () => {
    const d = toDelete;
    setToDelete(null);
    if (!d) return;
    deleteRow.mutate(toRecordId(String(d.id)), {
      onSuccess: () => toast.success(i18n_actions.deleted.replace("{0}", name)),
      onError: (err) => toast.error(err.message),
    });
  };

  const onDeleteMany = async () => {
    const rows = toDeleteMany?.rows || [];
    const onDone = toDeleteMany?.onDone;
    setToDeleteMany(null);
    // - one call w/ all the ids
    try {
      const ok = (
        await deleteRows.mutateAsync(rows.map((d) => toRecordId(String(d.id))))
      ).length;
      if (ok) {
        toast.success(
          i18n_actions.deleted.replace(
            "{0}",
            ok === 1 ? name : ok + " " + plural,
          ),
        );
      }
      if (ok < rows.length) {
        toast.error(
          i18n_msg.deleteManyNotAll
            .replace("{0}", String(rows.length - ok))
            .replace("{1}", plural),
        );
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
    onDone?.();
  };

  /** Asks to confirm, then deletes the rows (ex: rows checked in the list) */
  const deleteMany = (rows: RecordData[], onDone?: () => void) => {
    if (!rows.length) return;
    if (rows.length === 1) setToDelete(rows[0]);
    else setToDeleteMany({ rows, onDone });
  };

  /** "Handpick" menu item for several rows (null if not available) */
  const handpickItem = (rows: RecordData[]) =>
    handpicks.itemForMany(rows.map((d) => String(d.id)));

  /** "addTo" items (ex: "Add to playlist") for several rows */
  const addToItems = (rows: RecordData[]) => addTo.itemsFor(rows);

  /** Menu for a row (cell content) */
  const menu = (d: RecordData): ReactNode => (
    <ActionMenu
      label={i18n_actions.moreActions}
      items={[
        {
          id: "edit",
          label: i18n_actions.edit,
          onClick: () => setToEdit(d),
        },
        // - "Duplicate" only in the collections (not the List and Cards views)
        ...(parentEntity
          ? [
              {
                id: "duplicate",
                label: i18n_actions.duplicate,
                onClick: () => onDuplicate(d),
              },
            ]
          : []),
        ...(() => {
          const hp = handpicks.itemFor(d.id as string | number);
          return hp ? [hp] : [];
        })(),
        ...addTo.itemsFor([d]),
        {
          id: "delete",
          label: i18n_actions.delete1,
          danger: true,
          onClick: () => setToDelete(d),
        },
      ]}
    />
  );

  /** Opens the side panel w/ an empty form (values: by field id, for the API) */
  const add = (prefill?: RecordData) => setToAdd({ prefill });

  /** Side panel (edit) and confirmation (delete): to render once, anywhere */
  const dialogs = show ? (
    <>
      {handpicks.dialog}
      <Drawer
        isOpen={!!toAdd}
        onClose={() => setToAdd(null)}
        title={capitalize(
          i18n_actions.newEntity.replace("{0}", model?.name || ""),
        )}
      >
        {toAdd && (
          <One
            entity={entity}
            id="0"
            prefill={toAdd.prefill}
            onCancel={() => setToAdd(null)}
            onSaved={() => {
              setToAdd(null);
              refresh(parent);
            }}
          />
        )}
      </Drawer>
      <Drawer
        isOpen={!!toEdit}
        onClose={() => setToEdit(null)}
        title={name}
        link={
          toEdit
            ? {
                to: `/${evoPath}/${entity}/edit/${toEdit.id}`,
                label: i18n_actions.openPage.replace("{0}", model?.name || ""),
              }
            : null
        }
      >
        {toEdit && (
          <One
            entity={entity}
            id={String(toEdit.id)}
            onCancel={() => setToEdit(null)}
            onSaved={() => {
              setToEdit(null);
              refresh(parent);
            }}
          />
        )}
      </Drawer>
      <Modal
        isOpen={!!toDeleteMany}
        onClose={() => setToDeleteMany(null)}
        title={i18n_msg.delete.replace(
          "{0}",
          (toDeleteMany?.rows.length || "") + " " + plural,
        )}
        width={360}
        footer={
          <>
            <Button
              label={i18n_actions.cancel}
              onClick={() => setToDeleteMany(null)}
            />
            <Button
              type="primary"
              label={i18n_actions.ok}
              onClick={onDeleteMany}
            />
          </>
        }
      >
        {i18n_msg.deleteManyConfirmation
          .replace("{0}", String(toDeleteMany?.rows.length || ""))
          .replace("{1}", plural)}
      </Modal>
      <Modal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        title={i18n_msg.delete.replace("{0}", model?.name || "")}
        width={360}
        footer={
          <>
            <Button
              label={i18n_actions.cancel}
              onClick={() => setToDelete(null)}
            />
            <Button type="primary" label={i18n_actions.ok} onClick={onDelete} />
          </>
        }
      >
        {i18n_msg.deleteConfirmation.replace("{0}", model?.name || "")}
      </Modal>
    </>
  ) : null;

  return { show, menu, dialogs, add, deleteMany, handpickItem, addToItems };
};
