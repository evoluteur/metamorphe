// Evolutility-UI-React :: /views/one/Browse.tsx

// Read-only view to browse one record.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useParams } from "react-router-dom";
import { i18n_actions } from "i18n/i18n";
import { useCan } from "utils/session";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import Panel from "components/ui/Panel/Panel";
import config from "config";
import Collection from "../shared/Collection/Collection";
import FormGroups, { useLayoutMode } from "../shared/FormGroups/FormGroups";
import Comments from "../shared/Comments/Comments";
import type { Field as FieldDef, Model, RecordData } from "types/model";
// #endregion

import "../shared/Form.scss";

export interface BrowseProps {
  entity: string;
  model: Model;
  data: RecordData;
  /** Record id (default: from the url) */
  id?: string;
  /** In a side panel: the first button closes it (instead of going to the list) */
  onClose?: () => void;
}

const Browse = ({ entity, model, data, id: idProp, onClose }: BrowseProps) => {
  const { id: idParam = 0 } = useParams<{ id: string }>();
  const id = idProp ?? idParam;
  const canWrite = useCan("editor");
  const layoutMode = useLayoutMode() && !model.dataSource;
  const showComments = config.withComments && !!Number(id) && !model.dataSource;

  const fnFieldReadOnly = (f: FieldDef) => (
    <Field key={f.id} fieldDef={f} value={data?.[f.id]} readOnly />
  );

  return (
    <div className="evo-one-browse">
      <div className="evol-pnls">
        <FormGroups model={model} renderField={fnFieldReadOnly} />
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
        {showComments && !layoutMode && <Comments entity={entity} id={id} />}
        <div
          className="form-buttons noprint"
          style={layoutMode ? { display: "none" } : undefined}
        >
          {onClose ? (
            <Button
              type="default"
              label={i18n_actions.close}
              onClick={onClose}
            />
          ) : (
            <Button
              url={`../${entity}/list`}
              type="default"
              label={i18n_actions.cancel}
            />
          )}
          {canWrite && !model.readOnly && (
            <Button
              icon="edit"
              url={`../${entity}/edit/${id}`}
              type="primary"
              label={i18n_actions.edit}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Browse;
