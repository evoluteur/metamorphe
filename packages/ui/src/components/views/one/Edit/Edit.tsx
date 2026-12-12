/* eslint-disable react-hooks/exhaustive-deps */
// Evolutility-UI-React :: /views/one/Edit.tsx

// View to add or update one record at a time.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { i18n_actions, i18n_validation } from "i18n/i18n";
import { fieldTypes as ft, fieldIsArray } from "utils/dico";
import { validate, validateField } from "utils/validation";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import config from "config";
import Collection from "../shared/Collection/Collection";
import FormGroups, { useDesignMode } from "../shared/FormGroups/FormGroups";
import Comments from "../shared/Comments/Comments";
import JsonView, { useJsonMode } from "../shared/JsonView/JsonView";
import type {
  Field as FieldDef,
  FieldChangeArg,
  Model,
  RecordData,
} from "types/model";
// #endregion

import "../shared/Form.scss";

export interface EditProps {
  entity: string;
  model: Model;
  data: RecordData;
  onFieldChange: (fid: string, value: unknown) => void;
  onSave: (data: RecordData) => void;
  /** Record id (default: from the url) */
  id?: string;
  /** Edit in a side panel: Cancel closes it (instead of leaving the page) */
  onCancel?: () => void;
}

const Edit = ({
  entity,
  model,
  data,
  onFieldChange,
  onSave,
  id: idProp,
  onCancel,
}: EditProps) => {
  const [invalids, setInvalids] = useState<Record<string, string> | null>(null);
  const { id: idParam = 0 } = useParams<{ id: string }>();
  const id = idProp ?? idParam;
  const isNew = id === 0 || id === "0";

  const clickSave = useCallback(() => {
    const v = validate(model, data);
    if (v.isValid) {
      setInvalids(null);
      onSave(data);
    } else {
      setInvalids(v.invalids);
      toast.error(i18n_validation.incomplete + " " + v.messages.join(" "));
    }
  }, [entity, data, onSave]);

  const fieldChange = useCallback(
    (evt: FieldChangeArg, obj?: { name: string }) => {
      const fid =
        "target" in evt ? evt.target.id : (obj as { name: string }).name;
      const f = model.fieldsH[fid];
      let v: unknown;
      if (fieldIsArray(f)) {
        // - many values (isArray, ex: actors of a movie): the whole list
        v = "target" in evt ? evt.target.value : undefined;
      } else if (f.type === ft.bool) {
        v = "target" in evt ? evt.target.checked : undefined;
      } else if (f.type === ft.lov) {
        if (f.object) {
          const { value, label } = evt as {
            value: string | number;
            label?: unknown;
          };
          v = { id: value, name: label };
        } else {
          v = { id: "target" in evt ? evt.target.value : undefined };
        }
      } else {
        v = "target" in evt ? evt.target.value : undefined;
      }
      if (invalids && invalids[fid]) {
        const fValidation = validateField(f, v);
        if (!fValidation) {
          const newInvalids: Record<string, string> = { ...invalids };
          delete newInvalids[fid];
          setInvalids(
            Object.keys(newInvalids).length === 0 ? null : newInvalids,
          );
        }
      }
      onFieldChange(fid, v);
    },
    [entity, invalids, onFieldChange, model],
  );

  const linkCancel = `../${entity}/${isNew ? "list" : "browse/" + id}`;
  const layoutMode = useDesignMode() && !model.dataSource;
  const jsonMode = useJsonMode();
  const fnField = (f: FieldDef | undefined, width?: number) => {
    if (f) {
      const invalidMsg = invalids ? invalids[f.id] : null;
      return (
        <Field
          key={f.id}
          fieldDef={f}
          width={width}
          label={f.labelEdit || f.label}
          value={data?.[f.id]}
          onChange={fieldChange}
          message={invalidMsg}
          invalid={!!invalidMsg}
        />
      );
    }
    return null;
  };

  const panelActionButtons = (
    <div className="form-buttons noprint">
      {onCancel ? (
        <Button type="default" label={i18n_actions.cancel} onClick={onCancel} />
      ) : (
        <Button type="default" label={i18n_actions.cancel} url={linkCancel} />
      )}
      <Button
        type="primary"
        onClick={clickSave}
        icon="save"
        label={i18n_actions.save}
      />
      {invalids && (
        <span className="evo-fld-invalid">{i18n_validation.incomplete}</span>
      )}
    </div>
  );

  // - title of the record (the parent of the new records of its collections)
  const titleValue = model.titleField ? data?.[model.titleField] : null;
  const parentTitle =
    titleValue && typeof titleValue === "object"
      ? (titleValue as { name?: string }).name
      : titleValue != null
        ? String(titleValue)
        : undefined;

  // - "JSON" mode (menu ⋮): the record as JSON, instead of the form
  if (jsonMode) {
    return <JsonView data={data} />;
  }

  return (
    <div className="evo-one-edit" role="form">
      <div className="evol-pnls">
        <FormGroups model={model} renderField={fnField} invalids={invalids} />
        {!isNew &&
          model.collections &&
          model.collections?.map((c) => {
            const cData = data[c.id];
            return c.hideIfEmpty && (!cData || cData.length === 0) ? null : (
              <Collection
                key={c.id || c.object}
                collecModel={c}
                collecData={cData}
                parentEntity={model.id}
                parentId={id}
                parentTitle={parentTitle}
                // - also in a side panel (ex: an album opened from its
                // - artist): "Add {name}" and the menus of the rows open
                // - another side panel, on top of it
                withActions
                openInPanel
                panel={{
                  title: c.title,
                  count: cData?.length,
                  collapsible: true,
                  header: c.header,
                  footer: c.footer,
                }}
              />
            );
          })}
        {!layoutMode && panelActionButtons}
        {config.withComments && !isNew && !model.dataSource && !layoutMode && (
          <Comments entity={entity} id={id} />
        )}
      </div>
    </div>
  );
};

export default Edit;
