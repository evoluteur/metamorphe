// Evolutility-UI-React :: /views/many/shared/FilterPopup/FilterPopup.tsx

// Popup to filter the List and Cards views, on 2 columns:
// - the fields (as in the Stats view), w/ a mark on the ones filtered
// - for the selected field: its values as checkboxes (list fields), w/ a
//   search on top when more than 20, or a condition (operator and value)
//   for the other fields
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
import { useMany } from "dao/queries";
import { getModel } from "utils/moMa";
import {
  applySelections,
  selectedSelections,
  selectionOp,
  type SelectionOp,
} from "utils/selections";
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./FilterPopup.scss";

// - list fields: their values as checkboxes
// - list of values: checkboxes ("is any of"), also for many records of an
// - object (lov w/ isArray)
const isListField = (f: Field) =>
  f.type === ft.lov && (!f.isArray || !!f.object);

// - id of the "Selections" item (after the fields)
const selectionsId = "*selections";

export interface FilterPopupProps {
  /** Object filtered (for its selections) */
  entity?: string;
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

// - lists of values w/ more items: a search on top
const searchMin = 20;
// - search w/o case nor accents ("otsuka" finds "Ōtsuka")
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const FilterPopup = ({
  entity,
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
  // - selections (saved filters) of the object, at the end of the fields
  const withSelections =
    !!entity && entity !== "selection" && !!getModel("selection");
  const { data: selectionsData } = useMany(withSelections ? "selection" : "", {
    entity: "eq." + entity,
    order: "name.asc",
    pageSize: 100,
  });
  const selections = selectionsData?.rows || [];
  // - selections applied (url), and AND / OR (kept when none is applied)
  const selIds = selectedSelections(query);
  const [op, setOp] = useState<SelectionOp>(selectionOp(query));
  const showSelections = selectedId === selectionsId && selections.length > 0;
  const field = fields.find((f) => f.id === selectedId) || fields[0];
  const filters = parseFilters(query, fields);
  const current = filters.find((flt) => flt.fieldId === field?.id);
  // - list fields: "is any of" is the checkboxes, the other conditions below
  const listOnlyOps: FilterOperator[] | undefined =
    field && isListField(field) ? ["in"] : undefined;
  const advancedOps = field
    ? fieldOperators(field).filter((op) => !listOnlyOps?.includes(op))
    : [];
  // - search in the values of the field (long lists), by field
  const [find, setFind] = useState({ fieldId: "", text: "" });
  const findText = find.fieldId === field?.id ? find.text : "";
  // - list fields: the advanced filter is collapsed, unless it is used
  const [advancedOpenFor, setAdvancedOpenFor] = useState<string | null>(null);
  const usesAdvanced = !!current && !listOnlyOps?.includes(current.operator);
  const advancedOpen =
    !listOnlyOps || usesAdvanced || advancedOpenFor === field?.id;

  // - close on click outside (not on the buttons of its filters bar, which
  //   open it; the buttons of another bar close it: one popup open at a time)
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (ref.current?.contains(target)) return;
      const toggle = target.closest?.("[data-filter-toggle]");
      const bar = ref.current?.closest(".evo-filters-bar");
      if (toggle && (!bar || bar.contains(toggle))) return;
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

  // - selections: several can be applied, w/ AND or OR (instead of the
  //   current filters)
  const toggleSelection = (id: string) => {
    const ids = selIds.includes(id)
      ? selIds.filter((x) => x !== id)
      : [...selIds, id];
    onChange(applySelections(query, selections, ids, op));
  };
  const changeOp = (newOp: SelectionOp) => {
    setOp(newOp);
    if (selIds.length > 1) {
      onChange(applySelections(query, selections, selIds, newOp));
    }
  };
  const selectionsPanel = () => (
    <>
      <div className="evo-filter-popup-selhead">
        <h3>{i18n.selections}</h3>
        <div
          className="evo-filter-popup-op"
          role="group"
          aria-label={i18n.selectionsOp}
        >
          {(["and", "or"] as SelectionOp[]).map((o) => (
            <button
              key={o}
              type="button"
              className={classnames({ active: op === o })}
              aria-pressed={op === o}
              title={o === "and" ? i18n.matchAll : i18n.matchAny}
              onClick={() => changeOp(o)}
            >
              {o === "and" ? i18n.and : i18n.or}
            </button>
          ))}
        </div>
      </div>
      <div
        className="evo-filter-popup-values evo-filter-popup-selections"
        role="group"
        aria-label={i18n.selections}
      >
        {selections.map((r) => {
          const id = String(r.id);
          return (
            <label
              key={id}
              title={r.description ? String(r.description) : undefined}
            >
              <input
                type="checkbox"
                checked={selIds.includes(id)}
                onChange={() => toggleSelection(id)}
              />
              {String(r.name || r.id)}
            </label>
          );
        })}
      </div>
    </>
  );

  const values = () => {
    const list = getList(field);
    const selected = selectedValues(query, field.id);
    if (!list.length) {
      return <p className="evo-filter-popup-none">{i18n.noValues}</p>;
    }
    const withSearch = list.length > searchMin;
    const q = fold(findText.trim());
    const shown = q ? list.filter((li) => fold(li.text).includes(q)) : list;
    return (
      <>
        {withSearch && (
          <input
            type="search"
            className="form-control evo-filter-popup-search"
            placeholder={i18n.searchValues}
            aria-label={i18n.searchValues}
            value={findText}
            onChange={(e) =>
              setFind({ fieldId: field.id, text: e.target.value })
            }
          />
        )}
        {shown.length === 0 && (
          <p className="evo-filter-popup-none">{i18n.noMatch}</p>
        )}
        <div
          className="evo-filter-popup-values"
          role="group"
          aria-label={field.label}
        >
          {shown.map((li) => {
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
      </>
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
                active: !showSelections && f.id === field.id,
                filtered: filters.some((flt) => flt.fieldId === f.id),
              })}
              aria-current={
                !showSelections && f.id === field.id ? "true" : undefined
              }
              onClick={() => setSelectedId(f.id)}
            >
              {f.labelShort || f.label}
            </button>
          </Fragment>
        ))}
        {selections.length > 0 && (
          <>
            <hr />
            <button
              type="button"
              className={classnames({ active: showSelections })}
              aria-current={showSelections ? "true" : undefined}
              onClick={() => setSelectedId(selectionsId)}
            >
              {i18n.selections}
            </button>
          </>
        )}
      </nav>
      {showSelections ? (
        <div className="evo-filter-popup-field">{selectionsPanel()}</div>
      ) : (
        <div className="evo-filter-popup-field">
          <h3>{field.label}</h3>
          {/* - list fields: their values, then the advanced filter too */}
          {isListField(field) && values()}
          {isListField(field) && advancedOps.length > 0 && (
            <h4 className="evo-filter-popup-advanced">
              <button
                type="button"
                aria-expanded={advancedOpen}
                onClick={() =>
                  setAdvancedOpenFor(advancedOpen ? null : field.id)
                }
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
              onApply={(flt) =>
                onChange(setFilter(query, flt, current?.fieldId))
              }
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
      )}
    </div>
  );
};

export default FilterPopup;
