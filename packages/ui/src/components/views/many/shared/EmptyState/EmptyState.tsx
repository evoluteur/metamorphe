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
  /** Small version (inside a panel, ex: collections): no hint or actions */
  compact?: boolean;
  /** Number of all the records (w/ filters): 0 is "no records yet" */
  totalAll?: number;
}

const fill = (txt: string, model: Model) =>
  txt.replaceAll("{0}", model.namePlural);

const EmptyState = ({
  model,
  hasFilters: filters = false,
  onClearFilters,
  compact = false,
  totalAll,
}: EmptyStateProps) => {
  const canWrite = useCan("editor");
  // - filtered, but no records at all: not a "no match"
  const hasFilters = filters && totalAll !== 0;
  const title = fill(hasFilters ? i18n.noMatchTitle : i18n.emptyTitle, model);
  const text = hasFilters
    ? totalAll
      ? i18n.newCriteriaOf.replace("{1}", String(totalAll))
      : i18n.newCriteria
    : i18n.emptyHint;
  return (
    <div
      className={"empty-state" + (compact ? " compact" : "")}
      data-testid="emptystate"
    >
      {model.icon && (
        <img className="empty-state-icon" src={pixPath + model.icon} alt="" />
      )}
      <h3 className="empty-state-title">{title}</h3>
      {!compact && <p className="empty-state-text">{fill(text, model)}</p>}
      <div className="empty-state-actions">
        {!compact && hasFilters && onClearFilters && (
          <Button
            type="primary"
            label={i18n.clearFilters}
            onClick={onClearFilters}
          />
        )}
        {!compact && !hasFilters && canWrite && (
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
