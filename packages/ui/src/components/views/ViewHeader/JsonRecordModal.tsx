// The record of the Browse and Edit views as JSON (read only, can be copied).
// (own component: the record is only fetched once the modal is open)
import { toast } from "react-toastify";
import { useOne } from "dao/queries";
import { i18n_actions } from "i18n/i18n";
import { toRecordId } from "utils/format";
import Alert from "components/ui/Alert/Alert";
import Button from "components/ui/Button/Button";
import Modal from "components/ui/Modal/Modal";

import "./JsonRecordModal.scss";

export interface JsonRecordModalProps {
  entity: string;
  id: string;
  onClose: () => void;
}

const JsonRecordModal = ({ entity, id, onClose }: JsonRecordModalProps) => {
  const { data, error } = useOne(entity, toRecordId(id));
  const json = data ? JSON.stringify(data, null, 2) : "";

  const onCopy = () =>
    navigator.clipboard
      ?.writeText(json)
      .then(() => toast.success(i18n_actions.copied))
      .catch((err: Error) => toast.error(err.message));

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={i18n_actions.json}
      width={640}
      footer={
        <>
          <Button label={i18n_actions.copy} onClick={onCopy} />
          <Button type="primary" label={i18n_actions.close} onClick={onClose} />
        </>
      }
    >
      {error && <Alert message={error.message} />}
      <pre className="evo-json-record">{json}</pre>
    </Modal>
  );
};

export default JsonRecordModal;
