import { useState } from "react";
import { toast } from "react-toastify";
import {
  useDeleteCollecRow,
  useDuplicateCollecRow,
  useRefreshEntity,
} from "dao/queries";
import { i18n_actions, i18n_msg } from "i18n/i18n";
import { capitalize, evoPath } from "utils/format";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import Button from "components/ui/Button/Button";
import Drawer from "components/ui/Drawer/Drawer";
import Modal from "components/ui/Modal/Modal";
import One from "components/views/one/One";
import TableBody from "components/views/many/shared/TableBody/TableBody";
import { toRecordId } from "utils/format";
// import EmptyState from "components/views/many/EmptyState";
import type {
  Collection as CollectionModel,
  Field,
  RecordData,
} from "types/model";

import "./Collection.scss";

export interface CollectionProps {
  collecModel: CollectionModel;
  collecData?: RecordData[] | null;
  /** Entity of the record the collection belongs to */
  parentEntity?: string;
  /** Rows have a menu (edit, duplicate, delete), in the Edit view */
  withActions?: boolean;
}

const Collection = ({
  collecModel,
  collecData,
  parentEntity,
  withActions = false,
}: CollectionProps) => {
  const childEntity = collecModel.object || collecModel.id;
  const childModel = getModel(childEntity);
  const canWrite = useCan("editor");
  const showActions =
    withActions &&
    canWrite &&
    !!parentEntity &&
    !!childModel &&
    !childModel.readOnly;
  const deleteRow = useDeleteCollecRow(parentEntity || "", childEntity);
  const duplicateRow = useDuplicateCollecRow(parentEntity || "", childEntity);
  const [toDelete, setToDelete] = useState<RecordData | null>(null);
  const [toEdit, setToEdit] = useState<RecordData | null>(null);
  const refresh = useRefreshEntity();

  const isEmpty = !(
    Array.isArray(collecData) &&
    collecData &&
    collecData?.length > 0
  );
  if (isEmpty) {
    return (
      <div className="evo-collec">
        <div className="empty-collec">No data yet.</div>
      </div>
    );
    // return <EmptyState model={collecModel} isNested={true} />;
  }
  const link = `/${evoPath}/${childEntity}/browse/`;
  const fields = collecModel.fields as Field[];
  const name = capitalize(childModel?.name || "");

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

  const tableHeader = (
    <thead>
      <tr>
        {fields.map((f) => (
          <th key={f.id}>{f.labelShort || f.label}</th>
        ))}
        {showActions && <th />}
      </tr>
    </thead>
  );

  return (
    <div className="evo-collec">
      <table className="table">
        {tableHeader}
        <TableBody
          fields={fields}
          data={collecData as RecordData[]}
          iconPath={collecModel?.icon}
          link={link}
          rowActions={
            showActions
              ? (d) => (
                  <ActionMenu
                    label={i18n_actions.moreActions}
                    items={[
                      {
                        id: "edit",
                        label: i18n_actions.edit,
                        onClick: () => setToEdit(d),
                      },
                      {
                        id: "duplicate",
                        label: i18n_actions.duplicate,
                        onClick: () => onDuplicate(d),
                      },
                      {
                        id: "delete",
                        label: i18n_actions.delete1,
                        danger: true,
                        onClick: () => setToDelete(d),
                      },
                    ]}
                  />
                )
              : undefined
          }
        />
      </table>
      <Drawer
        isOpen={!!toEdit}
        onClose={() => setToEdit(null)}
        title={capitalize(childModel?.name || "")}
      >
        {toEdit && (
          <One
            entity={childEntity}
            id={String(toEdit.id)}
            onCancel={() => setToEdit(null)}
            onSaved={() => {
              setToEdit(null);
              refresh(parentEntity || childEntity);
            }}
          />
        )}
      </Drawer>
      <Modal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        title={i18n_msg.delete.replace("{0}", childModel?.name || "")}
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
        {i18n_msg.deleteConfirmation.replace("{0}", childModel?.name || "")}
      </Modal>
    </div>
  );
};

export default Collection;
