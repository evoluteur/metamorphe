// Confirmation to delete the record of the Browse and Edit views.
// (own component: the mutation is only set up once the modal is open)
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDeleteOne } from "dao/queries";
import { i18n_actions, i18n_msg } from "i18n/i18n";
import { capitalize, evoPath, toRecordId } from "utils/format";
import { getModel } from "utils/moMa";
import Button from "components/ui/Button/Button";
import Modal from "components/ui/Modal/Modal";

export interface DeleteRecordModalProps {
  entity: string;
  id: string;
  onClose: () => void;
}

const DeleteRecordModal = ({ entity, id, onClose }: DeleteRecordModalProps) => {
  const model = getModel(entity);
  const navigate = useNavigate();
  const deleteOne = useDeleteOne(entity);

  const onDelete = () =>
    deleteOne.mutate(toRecordId(id), {
      onSuccess: () => {
        toast.success(
          i18n_actions.deleted.replace("{0}", capitalize(model?.name || "")),
        );
        navigate(`/${evoPath}/${entity}/list`);
      },
      onError: (err) => {
        toast.error(err.message);
        onClose();
      },
    });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={i18n_msg.delete.replace("{0}", model?.name || "")}
      width={360}
      footer={
        <>
          <Button label={i18n_actions.cancel} onClick={onClose} />
          <Button type="primary" label={i18n_actions.ok} onClick={onDelete} />
        </>
      }
    >
      {i18n_msg.deleteConfirmation.replace("{0}", model?.name || "")}
    </Modal>
  );
};

export default DeleteRecordModal;
