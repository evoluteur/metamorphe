import Button from "components/ui/Button/Button";
import { i18n_msg as i18n } from "i18n/i18n";
import { useCan } from "utils/session";
import { pixPath } from "utils/format";
import type { Model } from "types/model";

import "./EmptyState.scss";

export interface EmptyStateProps {
  model: Model;
  /** Does the user have search or filter criterias? */
  hasFilters?: boolean;
  /** Removes the search and filters */
  onClearFilters?: () => void;
}

const fill = (txt: string, model: Model) =>
  txt.replaceAll("{0}", model.namePlural);

const EmptyState = ({
  model,
  hasFilters = false,
  onClearFilters,
}: EmptyStateProps) => {
  const canWrite = useCan("editor");
  const title = fill(hasFilters ? i18n.noMatchTitle : i18n.emptyTitle, model);
  const text = hasFilters ? i18n.newCriteria : i18n.emptyHint;
  return (
    <div className="empty-state" data-testid="emptystate">
      {model.icon && (
        <img className="empty-state-icon" src={pixPath + model.icon} alt="" />
      )}
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-text">{fill(text, model)}</p>
      <div className="empty-state-actions">
        {hasFilters && onClearFilters && (
          <Button
            type="primary"
            label={i18n.clearFilters}
            onClick={onClearFilters}
          />
        )}
        {!hasFilters && canWrite && (
          <Button
            url={"../" + model.id + "/edit/0"}
            icon="add"
            type="primary"
            label={i18n.addTheFirst.replaceAll("{0}", model.name)}
          />
        )}
      </div>
    </div>
  );
};

export default EmptyState;
