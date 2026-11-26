// Evolutility-UI-React :: /views/one/Browse.tsx

// Read-only view to browse one record. Same panels as the Edit view (groups,
// widths, order of the fields); empty fields are hidden (they can be shown).
// The editing actions are in the header (pencil and menu).
// In "Edit layout" or "Edit fields" mode: the panels of the form.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useState } from "react";
import { useParams } from "react-router-dom";
import { i18n_actions, i18n_browse } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import FieldLabel from "components/Field/FieldLabel";
import Panel from "components/ui/Panel/Panel";
import config from "config";
import { useCan } from "utils/session";
import { lcRead, lcRemove, lcWrite } from "utils/localStorage";
import Collection from "../shared/Collection/Collection";
import FormGroups, { useDesignMode } from "../shared/FormGroups/FormGroups";
import Comments from "../shared/Comments/Comments";
import JsonView, { useJsonMode } from "../shared/JsonView/JsonView";
import BrowseValue from "./BrowseValue";
import { browseFieldWidth, browseGroups } from "utils/browse";
import type { Field as FieldDef, Model, RecordData } from "types/model";
// #endregion

import "../shared/Form.scss";
import "./Browse.scss";

// - "Show empty fields": remembered in the browser (all the objects)
const showEmptyKey = "browse-show-empty";
const readShowEmpty = (): boolean => {
  try {
    return lcRead(showEmptyKey) === "1";
  } catch {
    return false;
  }
};
const writeShowEmpty = (show: boolean) => {
  try {
    if (show) lcWrite(showEmptyKey, "1");
    else lcRemove(showEmptyKey);
  } catch {
    // - no localStorage (private mode...): not remembered
  }
};

export interface BrowseProps {
  entity: string;
  model: Model;
  data: RecordData;
  /** Record id (default: from the url) */
  id?: string;
  /** In a side panel: a button closes it */
  onClose?: () => void;
}

const Browse = ({ entity, model, data, id: idProp, onClose }: BrowseProps) => {
  const { id: idParam = 0 } = useParams<{ id: string }>();
  const id = idProp ?? idParam;
  const [showEmpty, setShowEmpty] = useState(readShowEmpty);
  const designMode = useDesignMode() && !model.dataSource;
  const jsonMode = useJsonMode();
  // - Edit button: editors, on the objects which can be changed (not in a
  //   side panel: the record is edited in the page)
  const canEdit = useCan("editor") && !model.readOnly && !onClose;
  const showComments = config.withComments && !!Number(id) && !model.dataSource;

  const fnFieldReadOnly = (f: FieldDef) => (
    <Field key={f.id} fieldDef={f} value={data?.[f.id]} readOnly />
  );

  const { groups, nbEmpty } = browseGroups(model, data, showEmpty);

  // - "JSON" mode (menu ⋮): the record as JSON, instead of the form
  if (jsonMode) {
    return <JsonView data={data} />;
  }

  return (
    <div className="evo-one-browse">
      <div className="evol-pnls">
        {designMode ? (
          <FormGroups model={model} renderField={fnFieldReadOnly} />
        ) : (
          groups.map(({ group: g, fields, alone }, idx) => (
            <Panel
              key={g.id || "g" + idx}
              title={g.label || g.title || ""}
              header={g.header}
              footer={g.footer}
              width={g.width}
            >
              <div className="evol-fset">
                {fields.map((f) => (
                  <div
                    key={f.id}
                    className="evol-fld evo-browse-fld"
                    style={{ width: `${browseFieldWidth(f, alone)}%` }}
                  >
                    <FieldLabel field={f} readOnly />
                    <div className="evo-browse-value">
                      <BrowseValue fieldDef={f} value={data[f.id]} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          ))
        )}
        {!designMode && nbEmpty > 0 && (
          <button
            type="button"
            className="evo-browse-empty noprint"
            onClick={() => {
              setShowEmpty(!showEmpty);
              writeShowEmpty(!showEmpty);
            }}
          >
            {showEmpty
              ? i18n_browse.hideEmpty
              : i18n_browse.showEmpty.replace("{0}", String(nbEmpty))}
          </button>
        )}
        {model.collections?.map((c) => {
          const cData = data[c.id];
          return (
            cData &&
            cData.length > 0 && (
              <Panel
                key={c.id || c.object}
                title={c.title}
                count={cData?.length}
                collapsible
                header={c.header}
                footer={c.footer}
              >
                <Collection collecModel={c} collecData={cData} />
              </Panel>
            )
          );
        })}
        {!designMode && (onClose || canEdit) && (
          <div className="form-buttons noprint">
            {onClose && (
              <Button
                type="default"
                label={i18n_actions.close}
                onClick={onClose}
              />
            )}
            {canEdit && (
              <Button
                icon="edit"
                url={`../${entity}/edit/${id}`}
                type="primary"
                label={i18n_actions.edit}
              />
            )}
          </div>
        )}
        {showComments && !designMode && <Comments entity={entity} id={id} />}
      </div>
    </div>
  );
};

export default Browse;
