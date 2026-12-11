// Evolutility-UI-React :: /views/one/shared/FieldDrawer/FieldDrawer.tsx

// Side panel to edit the definition of a field (record of the Designer model
// "field"): "Edit field" in the menu of Browse and Edit, and the "Edit
// fields" mode (a click on a field).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import Drawer from "components/ui/Drawer/Drawer";
import One from "components/views/one/One";
import { i18n_fieldsMode } from "i18n/i18n";
import type { Model } from "types/model";

export interface FieldDrawerProps {
  model: Model;
  /** Id of the field (null: closed) */
  fid: string | null;
  /** A new field of the model (fid ignored) */
  isNew?: boolean;
  onClose: () => void;
}

const FieldDrawer = ({
  model,
  fid,
  isNew = false,
  onClose,
}: FieldDrawerProps) => {
  const f = fid && !isNew ? model.fieldsH?.[fid] : undefined;
  return (
    <Drawer
      isOpen={!!f || isNew}
      onClose={onClose}
      title={
        isNew
          ? i18n_fieldsMode.newTitle
          : f
            ? i18n_fieldsMode.title.replace("{0}", f.label)
            : ""
      }
    >
      {isNew && (
        // - the object of the field filled in
        <One
          key="new-field"
          entity="field"
          id="0"
          prefill={{ model: model.id }}
          onSaved={onClose}
          onCancel={onClose}
        />
      )}
      {f && (
        <One
          key={fid}
          entity="field"
          id={`${model.id}.${fid}`}
          view="edit"
          onSaved={onClose}
          onCancel={onClose}
        />
      )}
    </Drawer>
  );
};

export default FieldDrawer;
