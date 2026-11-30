// Menu of a row for the rows of the List and Cards views (edit in a side
// panel, handpick, delete) and of the collections of the Edit view (edit,
// duplicate, delete).
import { useState, type ReactNode } from "react";
import { toast } from "react-toastify";
import {
  useDeleteCollecRow,
  useDuplicateCollecRow,
  useRefreshEntity,
} from "dao/queries";
import { i18n_actions, i18n_msg } from "i18n/i18n";
import { capitalize, toRecordId } from "utils/format";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import Button from "components/ui/Button/Button";
import Drawer from "components/ui/Drawer/Drawer";
import Modal from "components/ui/Modal/Modal";
import One from "components/views/one/One";
import { useHandpicks } from "components/views/ViewHeader/useHandpickMenu";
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
  const duplicateRow = useDuplicateCollecRow(parent, entity);
  const refresh = useRefreshEntity();
  const [toDelete, setToDelete] = useState<RecordData | null>(null);
  const [toEdit, setToEdit] = useState<RecordData | null>(null);
  // - new record (collections): its values filled in (ex: the parent)
  const [toAdd, setToAdd] = useState<{ prefill?: RecordData } | null>(null);
  const name = capitalize(model?.name || "");
  // - "Handpick" (rows of the List and Cards views, not in collections)
  const handpicks = useHandpicks(entity, show && !parentEntity);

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
      <Drawer isOpen={!!toEdit} onClose={() => setToEdit(null)} title={name}>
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

  return { show, menu, dialogs, add };
};
