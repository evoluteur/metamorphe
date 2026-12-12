// Evolutility-UI-React :: /views/custom/useViewUpdate.ts

// Changes asked by a custom view (evol.update): only the records it shows,
// only the fields of the model it can change, checked as in Edit, then saved
// at once (the API checks again: roles, validation, visibility).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useCallback } from "react";
import { useSaveOne } from "dao/queries";
import { valuesToRecord } from "dao/mapping";
import { i18n_errors, i18n_validation } from "i18n/i18n";
import { diffData, validate } from "utils/validation";
import type { Model, RecordData } from "types/model";

// - error w/ the invalid fields (sent back to the view)
export const invalidError = (message: string, invalids: unknown) =>
  Object.assign(new Error(message), { invalids });

// - record asked by the view (one of the records it shows)
export const viewRecord = (records: RecordData[], id: string): RecordData => {
  const r = records.find((x) => String(x.id) === String(id));
  if (!r) throw new Error(i18n_errors.viewOtherRecord);
  return r;
};

// - values asked by the view: the fields of the model it can change, in the
//   shape of the views (lov: { id, name })
export const viewChanges = (
  model: Model,
  values: Record<string, unknown>,
): RecordData => {
  const fields = model.fields.filter(
    (f) => Object.hasOwn(values, f.id) && !f.readOnly && !f.onlyDB,
  );
  if (!fields.length) throw new Error(i18n_errors.viewNoFields);
  const picked = Object.fromEntries(fields.map((f) => [f.id, values[f.id]]));
  return valuesToRecord(model.fields, picked);
};

// - changes of the views saved at once
export const useViewUpdate = (
  model: Model,
  records: RecordData[],
  canEdit: boolean,
) => {
  const saveOne = useSaveOne(model.id);
  return useCallback(
    async (id: string, values: Record<string, unknown>) => {
      if (!canEdit) throw new Error(i18n_errors.notAllowed);
      const record = viewRecord(records, id);
      const merged = { ...record, ...viewChanges(model, values) };
      const v = validate(model, merged);
      if (!v.isValid) {
        throw invalidError(
          i18n_validation.incomplete + " " + v.messages.join(" "),
          v.invalids,
        );
      }
      const delta = diffData(model, record, merged);
      if (!delta) return { saved: false };
      await saveOne.mutateAsync({
        id: record.id as string | number,
        data: delta,
      });
      return { saved: true };
    },
    [canEdit, records, model, saveOne],
  );
};
