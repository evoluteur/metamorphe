// Evolutility-UI-React :: /views/one/Browse.tsx

// Read-only view to browse one record. Same panels as the Edit view (layout,
// widths, order of the fields); all fields are shown, even empty ones.
// The editing actions are in the header (pencil and menu).
// In "Edit layout" mode: the panels of the form.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useParams } from "react-router-dom";
import { i18n_actions } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import FieldLabel from "components/Field/FieldLabel";
import Panel from "components/ui/Panel/Panel";
import config from "config";
import { useCan } from "utils/session";
import Collection from "../shared/Collection/Collection";
import FormGroups, { useDesignMode } from "../shared/FormGroups/FormGroups";
import TabbedGroups from "../shared/TabbedGroups/TabbedGroups";
import Comments from "../shared/Comments/Comments";
import JsonView, { useJsonMode } from "../shared/JsonView/JsonView";
import BrowseValue from "./BrowseValue";
import { browseFieldWidth, browseGroups } from "utils/browse";
import { colsPercent } from "utils/width";
import type { Field as FieldDef, Model, RecordData } from "types/model";
// #endregion

import "../shared/Form.scss";
import "./Browse.scss";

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
  const designMode = useDesignMode() && !model.dataSource;
  const jsonMode = useJsonMode();
  // - Edit button: editors, on the objects which can be changed (not in a
  //   side panel: the record is edited in the page)
  const canEdit = useCan("editor") && !model.readOnly && !onClose;
  const showComments = config.withComments && !!Number(id) && !model.dataSource;

  const fnFieldReadOnly = (f: FieldDef, width?: number) => (
    <Field
      key={f.id}
      fieldDef={f}
      width={width}
      value={data?.[f.id]}
      readOnly
    />
  );

  const { groups } = browseGroups(model, data, true);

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
          // - panels (in tabs if the layout of the model has tabs)
          <TabbedGroups
            groups={groups.map((x) => x.group)}
            renderPanel={(g, idx) => {
              const { fields, alone } = groups[idx];
              return (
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
                        style={{
                          width: colsPercent(browseFieldWidth(g, f.id, alone)),
                        }}
                      >
                        <FieldLabel field={f} readOnly />
                        <div className="evo-browse-value">
                          <BrowseValue fieldDef={f} value={data[f.id]} />
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
              );
            }}
          />
        )}
        {model.collections?.map((c) => {
          const cData = data[c.id];
          return (
            cData &&
            cData.length > 0 && (
              // - in its own panel ("Compare" in its header)
              <Collection
                key={c.id || c.object}
                collecModel={c}
                collecData={cData}
                panel={{
                  title: c.title,
                  count: cData?.length,
                  collapsible: true,
                  header: c.header,
                  footer: c.footer,
                }}
              />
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
