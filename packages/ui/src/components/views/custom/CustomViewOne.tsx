// Evolutility-UI-React :: /views/custom/CustomViewOne.tsx

// Custom view of one record ("/{entity}/v/{viewId}/{id}"): gets the view
// (model "view") and shows the record in it. Changes asked by the view
// (evol.update) are saved at once, or kept until the Save button below the
// view (views w/ "saveMode" 2: the record being edited, as in Edit).
// New and Delete stay in the app (menu of the record).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useOne } from "dao/queries";
import { i18n_actions, i18n_errors, i18n_validation } from "i18n/i18n";
import { toRecordId } from "utils/format";
import { useCan } from "utils/session";
import { validate } from "utils/validation";
import { isDraftView, type ViewDef } from "utils/customViews";
import Alert from "components/ui/Alert/Alert";
import Button from "components/ui/Button/Button";
import Spinner from "components/ui/Spinner/Spinner";
import CustomView from "./CustomView";
import { useViewUpdate, viewChanges, viewRecord } from "./useViewUpdate";
import type { Model, RecordData } from "types/model";

export interface CustomViewOneProps {
  viewId: string;
  model: Model;
  /** The record (as saved) */
  record: RecordData;
  /** The record w/ the changes not saved yet (views w/ a Save button) */
  data: RecordData;
  /** Changes kept until Save (into the record being edited) */
  onValuesChange: (values: RecordData) => void;
  /** Save and Cancel of the views w/ a Save button */
  onSave: () => void;
  onReset: () => void;
  saving?: boolean;
}

const CustomViewOne = ({
  viewId,
  model,
  record,
  data,
  onValuesChange,
  onSave,
  onReset,
  saving = false,
}: CustomViewOneProps) => {
  const { data: def, isLoading, error } = useOne("view", toRecordId(viewId));
  const view = def as ViewDef | null | undefined;
  const draft = !!view && isDraftView(view);
  const canEdit = useCan("editor") && !model.readOnly && !model.dataSource;
  // - fields refused by Save, until the record changes
  const [refused, setRefused] = useState<{
    source: RecordData;
    invalids: Record<string, string>;
  } | null>(null);
  const invalids = refused?.source === data ? refused.invalids : null;

  const shown = draft ? data : record;
  const records = useMemo(() => [shown], [shown]);
  const extra = useMemo(
    () => ({
      canEdit,
      mode: draft ? ("draft" as const) : ("now" as const),
      invalids,
    }),
    [canEdit, draft, invalids],
  );

  // - saved at once, or kept until Save (into the record being edited)
  const saveNow = useViewUpdate(model, records, canEdit);
  const onUpdate = useCallback(
    async (id: string, values: Record<string, unknown>) => {
      if (!draft) return saveNow(id, values);
      if (!canEdit) throw new Error(i18n_errors.notAllowed);
      viewRecord(records, id);
      onValuesChange(viewChanges(model, values));
      return { saved: false };
    },
    [draft, saveNow, canEdit, records, onValuesChange, model],
  );

  const clickSave = () => {
    const v = validate(model, data);
    if (v.isValid) {
      setRefused(null);
      onSave();
    } else {
      setRefused({ source: data, invalids: v.invalids });
      toast.error(i18n_validation.incomplete + " " + v.messages.join(" "));
    }
  };

  if (isLoading) return <Spinner />;
  if (error) {
    return <Alert title={i18n_errors.serverError} message={error.message} />;
  }
  // - a view of another object: not for this record
  if (!view || (view.entity && view.entity !== model.id)) {
    return (
      <Alert
        title={i18n_errors.error}
        message={i18n_errors.badView.replace("{0}", viewId)}
      />
    );
  }
  return (
    <>
      <CustomView
        def={view}
        model={model}
        records={records}
        extra={extra}
        onUpdate={onUpdate}
      />
      {draft && canEdit && (
        <div className="form-buttons noprint">
          <Button
            type="default"
            label={i18n_actions.cancel}
            onClick={onReset}
          />
          <Button
            type="primary"
            icon="save"
            label={i18n_actions.save}
            onClick={saving ? null : clickSave}
          />
        </div>
      )}
    </>
  );
};

export default CustomViewOne;
