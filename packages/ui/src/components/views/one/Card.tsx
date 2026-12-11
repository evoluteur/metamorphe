// Evolutility-UI-React :: /views/one/Card.tsx

// Single card (usually part of a set of Cards)

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { memo, type ReactNode } from "react";
import Icon from "components/ui/Icon/Icon";
import { Link } from "react-router-dom";
import { getModel } from "utils/moMa";
import { pixPath, cardMaxLength } from "utils/format";
import config from "config";
import { i18n_comments } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import FieldValue from "components/Field/browse/FieldValue";
import RowFavorite from "components/views/many/shared/RowFavorite/RowFavorite";
import { useSession } from "utils/session";
import { pickUrl } from "components/shell/SideBar/navPicks";

import "components/views/one/shared/Tags/Tags.scss";
import type { Field, RecordData } from "types/model";

export interface CardProps {
  /** Model id (Object unique key). */
  entity: string;
  /** List of fields metadata. */
  fields: Field[];
  /** Data (1 single record/Object). */
  data?: RecordData | null;
  /** Menu of the card (⋮), as for the rows of the List view */
  actions?: ReactNode;
  /** Checkbox to select the card, as for the rows of the List view */
  select?: ReactNode;
  /** The card is selected (checked) */
  checked?: boolean;
}

const Card = memo(
  ({ entity, data, fields, actions, select, checked }: CardProps) => {
    const d = data || {};
    const m = getModel(entity)!;
    const linkBrowse = `../${entity}/${m.defaultViewOne || "browse"}/`;
    // - favorite (logged-in users) and tags, from the list
    const session = useSession();
    const withFavorite =
      (!session.authEnabled || !!session.user) && d._favorite !== undefined;
    const tags = Array.isArray(d._tags) ? (d._tags as string[]) : [];
    // - only one field under the title: no label (the value speaks for itself)
    const withLabels = (fields?.length || 0) > 2;

    return (
      <div className={checked ? "panel card-checked" : "panel"}>
        {fields?.map((f, idx) => {
          const fv = (
            <FieldValue
              fieldDef={f}
              value={d[f.id]}
              maxLength={cardMaxLength(f)}
            />
          );
          if (idx === 0) {
            return (
              <div key={f.id} className="card-title">
                <h2>
                  {select && <span className="card-select">{select}</span>}
                  <Link to={pickUrl(entity, d) || linkBrowse + d.id}>
                    {m.icon && (
                      <img className="e-icon" src={pixPath + m.icon} alt="" />
                    )}
                    {fv || `( ${d.id} )`}
                  </Link>
                  {config.withComments && Number(d._comment_count) > 0 && (
                    <Link
                      to={linkBrowse + d.id}
                      className="card-comments"
                      title={`${d._comment_count} ${Number(d._comment_count) === 1 ? i18n_comments.comment : i18n_comments.comments}`}
                    >
                      <Icon
                        name={
                          Number(d._comment_count) === 1
                            ? "comment"
                            : "comments"
                        }
                        size="small"
                        theme="none"
                      />
                      {d._comment_count}
                    </Link>
                  )}
                  {withFavorite && d.id != null && (
                    <span className="card-favorite">
                      <RowFavorite
                        entity={entity}
                        id={d.id}
                        value={!!d._favorite}
                      />
                    </span>
                  )}
                </h2>
                {tags.length > 0 && (
                  <div className="evo-tags card-tags">
                    {tags.map((t) => (
                      <span key={t} className="evo-tag">
                        <Link
                          className="evo-tag-txt"
                          to={`../${entity}/cards?_tag=${encodeURIComponent(t)}`}
                        >
                          {t}
                        </Link>
                      </span>
                    ))}
                  </div>
                )}
                {actions && (
                  <div className="card-actions noprint">{actions}</div>
                )}
              </div>
            );
          }
          if (f.type === ft.image) {
            return (
              <div key={f.id} className="card-fld-center">
                <Link to={linkBrowse + d.id} aria-label="Browse">
                  {fv}
                </Link>
              </div>
            );
          }
          const icon = f.type === ft.lov && f.lovIcon ? d[`${f.id}_icon`] : "";
          const rfid = f.id + d.id;
          return (
            <div key={f.id}>
              {withLabels && (
                <label htmlFor={rfid}>{f.labelShort || f.label}: </label>
              )}
              <div
                id={rfid}
                aria-label={withLabels ? undefined : f.labelShort || f.label}
              >
                {icon && (
                  <img src={pixPath + icon} className="lov-icon" alt="" />
                )}
                {fv}
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);

export default Card;
