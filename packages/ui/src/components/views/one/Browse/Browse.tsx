// Evolutility-UI-React :: /views/one/Browse.tsx

// Read-only view to browse one record:
// - the image of the record (if any) large, beside the details
// - chips for lov values w/ icons and booleans that are true
// - the details as a list of labels and values (empty ones hidden)
// The editing actions are in the header (pencil and menu).
// In "Edit layout" or "Edit fields" mode: the panels of the form.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useState } from "react";
import { useParams } from "react-router-dom";
import classnames from "classnames";
import { i18n_actions, i18n_browse } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Field from "components/Field/Field";
import Panel from "components/ui/Panel/Panel";
import config from "config";
import Collection from "../shared/Collection/Collection";
import FormGroups, { useDesignMode } from "../shared/FormGroups/FormGroups";
import Comments from "../shared/Comments/Comments";
import BrowseValue from "./BrowseValue";
import {
  chipFields,
  detailGroups,
  heroField,
  heroOnRight,
  isWideField,
} from "utils/browse";
import { filesUrl, pixPath } from "utils/format";
import { fieldTypes as ft } from "utils/dico";
import type {
  Field as FieldDef,
  LovValue,
  Model,
  RecordData,
} from "types/model";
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
  const [showEmpty, setShowEmpty] = useState(false);
  const designMode = useDesignMode() && !model.dataSource;
  const showComments = config.withComments && !!Number(id) && !model.dataSource;

  const fnFieldReadOnly = (f: FieldDef) => (
    <Field key={f.id} fieldDef={f} value={data?.[f.id]} readOnly />
  );

  const hero = heroField(model, data);
  const chips = chipFields(model, data);
  const { groups, nbEmpty } = detailGroups(model, data, showEmpty);
  // - section titles only w/ several groups
  const withTitles = groups.length > 1;

  const chip = (f: FieldDef) => {
    if (f.type === ft.bool) {
      return (
        <span key={f.id} className="evo-browse-chip">
          ✓ {f.labelShort || f.label}
        </span>
      );
    }
    const v = data[f.id] as LovValue;
    return (
      <span key={f.id} className="evo-browse-chip" title={f.label}>
        <img src={pixPath + v.icon} alt="" />
        {v.name}
      </span>
    );
  };

  return (
    <div className="evo-one-browse">
      <div className="evol-pnls">
        {designMode ? (
          <FormGroups model={model} renderField={fnFieldReadOnly} />
        ) : (
          <div
            className={classnames("evo-browse", {
              "evo-browse-hero": !!hero,
              // - same side as in the Edit view
              "hero-right": !!hero && heroOnRight(model, hero),
            })}
          >
            {hero && (
              <img
                className="evo-browse-image"
                src={filesUrl + data[hero.id]}
                alt={hero.label}
              />
            )}
            <div className="evo-browse-main">
              {chips.length > 0 && (
                <div className="evo-browse-chips">{chips.map(chip)}</div>
              )}
              {groups.map((g, idx) => (
                <section key={g.label + idx} className="evo-browse-group">
                  {withTitles && g.label && <h3>{g.label}</h3>}
                  <dl className="evo-browse-fields">
                    {g.fields.map((f) => (
                      <div
                        key={f.id}
                        className={isWideField(f) ? "wide" : undefined}
                      >
                        <dt>{f.labelShort || f.label}</dt>
                        <dd>
                          <BrowseValue fieldDef={f} value={data[f.id]} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
              {nbEmpty > 0 && (
                <button
                  type="button"
                  className="evo-browse-empty noprint"
                  onClick={() => setShowEmpty(!showEmpty)}
                >
                  {showEmpty
                    ? i18n_browse.hideEmpty
                    : i18n_browse.showEmpty.replace("{0}", String(nbEmpty))}
                </button>
              )}
            </div>
          </div>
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
        {onClose && !designMode && (
          <div className="form-buttons noprint">
            <Button
              type="default"
              label={i18n_actions.close}
              onClick={onClose}
            />
          </div>
        )}
        {showComments && !designMode && <Comments entity={entity} id={id} />}
      </div>
    </div>
  );
};

export default Browse;
