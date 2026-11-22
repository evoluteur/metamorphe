// Evolutility-UI-React :: /views/one/Browse.tsx

// Read-only view to browse one record.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useParams } from "react-router-dom";
import { i18n_actions } from "i18n/i18n";
import { fieldId2Field } from "utils/dico";
import { useCan } from "utils/session";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import Panel from "components/ui/Panel/Panel";
import config from "config";
import Collection from "../shared/Collection/Collection";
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
  const showComments = config.withComments && !!Number(id) && !model.dataSource;

  const fnFieldReadOnly = (f: FieldDef | undefined) => {
    if (f) {
      return <Field key={f.id} fieldDef={f} value={data?.[f.id]} readOnly />;
    }
    return null;
  };

  return (
    <div className="evo-one-browse">
      <div className="evol-pnls">
        {model.groups?.map((g, idx) => {
          const groupFields = fieldId2Field(g.fields, model.fieldsH);
          return (
            <Panel
              key={g.id || "g" + idx}
              title={g.label || g.title || ""}
              header={g.header}
              footer={g.footer}
              width={g.width}
            >
              <div className="evol-fset">
                {groupFields?.map(fnFieldReadOnly)}
              </div>
            </Panel>
          );
        })}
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
        {showComments && <Comments entity={entity} id={id} />}
        <div className="form-buttons noprint">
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
