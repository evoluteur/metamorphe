// Evolutility-UI-React :: /views/many/shared/FilterPopup/FilterPopup.tsx

// Popup to filter the List and Cards views, on 2 columns:
// - the fields (as in the Stats view), w/ a mark on the ones filtered
// - for the selected field: its values as checkboxes (list fields), or a
//   condition (operator and value) for the other fields
// The filters are in the url (see utils/advancedFilter.ts).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { Fragment, useEffect, useRef, useState } from "react";
import Icon from "components/ui/Icon/Icon";
import classnames from "classnames";
import { i18n_filters as i18n } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import { pixPath } from "utils/format";
import {
  fieldOperators,
  startsFilterGroup,
  parseFilters,
  removeFilter,
  setFilter,
  type FilterOperator,
} from "utils/advancedFilter";
import {
  selectedValues,
  setSelectedValues,
} from "../QuickFilters/QuickFilters";
import FilterForm from "../FiltersBar/FilterForm";
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./FilterPopup.scss";

// - list fields: their values as checkboxes
// - list of values: checkboxes ("is any of"), also for many records of an
// - object (lov w/ isArray)
const isListField = (f: Field) =>
  f.type === ft.lov && (!f.isArray || !!f.object);

export interface FilterPopupProps {
  /** Fields which can be filtered (of the model, then favorite...) */
  fields: Field[];
  query: ManyQueryOptions;
  /** Lists of values of the lov fields */
  getList: (f: Field) => LovListItem[];
  /** Field selected when opened (ex: click on a chip) */
  fieldId?: string;
  onChange: (query: ManyQueryOptions) => void;
  onClose: () => void;
}

const FilterPopup = ({
  fields,
  query,
  getList,
  fieldId,
  onChange,
  onClose,
}: FilterPopupProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(
    fieldId || fields.find(isListField)?.id || fields[0]?.id,
  );
  const field = fields.find((f) => f.id === selectedId) || fields[0];
  const filters = parseFilters(query, fields);
  const current = filters.find((flt) => flt.fieldId === field?.id);
  // - list fields: "is any of" is the checkboxes, the other conditions below
  const listOnlyOps: FilterOperator[] | undefined =
    field && isListField(field) ? ["in"] : undefined;
  const advancedOps = field
    ? fieldOperators(field).filter((op) => !listOnlyOps?.includes(op))
    : [];
  // - list fields: the advanced filter is collapsed, unless it is used
  const [advancedOpenFor, setAdvancedOpenFor] = useState<string | null>(null);
  const usesAdvanced = !!current && !listOnlyOps?.includes(current.operator);
  const advancedOpen =
    !listOnlyOps || usesAdvanced || advancedOpenFor === field?.id;

  // - close on click outside (not on the button which opens it) or Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (ref.current?.contains(target)) return;
      if (target.closest?.("[data-filter-toggle]")) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (!field) return null;

  const values = () => {
    const list = getList(field);
    const selected = selectedValues(query, field.id);
    if (!list.length) {
      return <p className="evo-filter-popup-none">{i18n.noValues}</p>;
    }
    return (
      <div
        className="evo-filter-popup-values"
        role="group"
        aria-label={field.label}
      >
        {list.map((li) => {
          const id = String(li.id);
          return (
            <label key={id}>
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={() =>
                  onChange(
                    setSelectedValues(
                      query,
                      field.id,
                      selected.includes(id)
                        ? selected.filter((v) => v !== id)
                        : [...selected, id],
                    ),
                  )
                }
              />
              {li.icon && <img src={pixPath + li.icon} alt="" />}
              {li.text}
            </label>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="evo-filter-popup"
      ref={ref}
      role="dialog"
      aria-label={i18n.title}
      data-testid="filter-popup"
    >
      <nav className="evo-filter-popup-fields" aria-label={i18n.fields}>
        {fields.map((f, idx) => (
          <Fragment key={f.id}>
            {/* - separator before favorite... and before created, updated... */}
            {startsFilterGroup(fields, idx) && <hr />}
            <button
              type="button"
              className={classnames({
                active: f.id === field.id,
                filtered: filters.some((flt) => flt.fieldId === f.id),
              })}
              aria-current={f.id === field.id ? "true" : undefined}
              onClick={() => setSelectedId(f.id)}
            >
              {f.labelShort || f.label}
            </button>
          </Fragment>
        ))}
      </nav>
      <div className="evo-filter-popup-field">
        <h3>{field.label}</h3>
        {/* - list fields: their values, then the advanced filter too */}
        {isListField(field) && values()}
        {isListField(field) && advancedOps.length > 0 && (
          <h4 className="evo-filter-popup-advanced">
            <button
              type="button"
              aria-expanded={advancedOpen}
              onClick={() => setAdvancedOpenFor(advancedOpen ? null : field.id)}
              disabled={usesAdvanced}
            >
              {i18n.advanced}
              <Icon
                name="chevron-down"
                theme="none"
                className="evo-filter-popup-chevron"
              />
            </button>
          </h4>
        )}
        {advancedOps.length > 0 && advancedOpen && (
          <FilterForm
            key={field.id + (current ? "." + current.operator : "")}
            fields={[field]}
            fixedField
            excludeOperators={listOnlyOps}
            filter={
              current && !listOnlyOps?.includes(current.operator)
                ? current
                : {
                    fieldId: field.id,
                    operator: advancedOps[0],
                    value: "",
                  }
            }
            getList={getList}
            onApply={(flt) => onChange(setFilter(query, flt, current?.fieldId))}
            onCancel={onClose}
          />
        )}
        {current && (
          <button
            type="button"
            className="evo-filter-popup-remove"
            onClick={() => onChange(removeFilter(query, field.id))}
          >
            {i18n.removeThis}
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterPopup;
