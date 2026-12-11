// Evolutility-UI-React :: /views/many/shared/FilterPopup/FilterPopup.tsx

// Popup to filter the List and Cards views, on 2 columns:
// - the fields (as in the Stats view), w/ a mark on the ones filtered
// - for the selected field: its values as checkboxes (list fields), w/ a
//   search on top when more than 20, or a condition (operator and value)
//   for the other fields
// and at the bottom of the fields: "Save filters as selection" (w/ filters)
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
import { itemsByHandpick } from "components/shell/SideBar/navPicks";
import { applySelections, selectedSelections } from "utils/selections";
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./FilterPopup.scss";

// - list fields: their values as checkboxes
// - list of values: checkboxes ("is any of"), also for many records of an
// - object (lov w/ isArray)
const isListField = (f: Field) => f.type === ft.lov;

// - id of the "Selections" item (after the fields), and of "Handpicked"
const selectionsId = "*selections";
const handpicksId = "*handpicks";

// - ids of the records filtered by id (url "id=in.1,2,3")
const idsOf = (query: ManyQueryOptions): string[] => {
  const v = String(query.id ?? "");
  return v.startsWith("in.") ? v.slice(3).split(",").filter(Boolean) : [];
};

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
  /** "Save filters as selection" at the bottom of the fields (none: hidden) */
  onSaveSelection?: () => void;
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
  onSaveSelection,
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
  // - handpicked lists of the object (w/ records): filter by their ids
  const withHandpicks =
    !!entity &&
    entity !== "handpick" &&
    !!getModel("handpick") &&
    !!getModel("handpick_item");
  const { data: handpicksData } = useMany(withHandpicks ? "handpick" : "", {
    entity: "eq." + entity,
    order: "name.asc",
    pageSize: 100,
  });
  const { data: hpItemsData } = useMany(
    withHandpicks && handpicksData?.rows?.length ? "handpick_item" : "",
    { order: "position.asc", pageSize: 1000 },
  );
  const hpIds = itemsByHandpick(hpItemsData?.rows || []);
  const handpicks = (handpicksData?.rows || []).filter(
    (r) => hpIds[String(r.id)]?.length,
  );
  const showSelections = selectedId === selectionsId && selections.length > 0;
  const showHandpicks = selectedId === handpicksId && handpicks.length > 0;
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

  // - selections: a click applies its filters (instead of the current
  //   ones), a click on the one applied removes it
  const applySelection = (id: string) => {
    const on = selIds.length === 1 && selIds[0] === id;
    onChange(applySelections(query, selections, on ? [] : [id], "and"));
  };
  // - handpicked lists: checked if all their records are in the filter;
  //   several: the records of any of them
  const filteredIds = idsOf(query);
  const isHpChecked = (hid: string) =>
    hpIds[hid].every((id) => filteredIds.includes(id));
  const toggleHandpick = (hid: string) => {
    const checked = handpicks
      .map((r) => String(r.id))
      .filter((x) => (x === hid ? !isHpChecked(x) : isHpChecked(x)));
    const ids = [...new Set(checked.flatMap((x) => hpIds[x]))];
    const q: ManyQueryOptions = { ...query };
    delete q.id;
    delete q.page;
    onChange(ids.length ? { ...q, id: "in." + ids.join(",") } : q);
  };
  const handpicksPanel = () => (
    <>
      <h3>{i18n.handpicked}</h3>
      <div
        className="evo-filter-popup-values"
        role="group"
        aria-label={i18n.handpicked}
      >
        {handpicks.map((r) => {
          const id = String(r.id);
          return (
            <label key={id}>
              <input
                type="checkbox"
                checked={isHpChecked(id)}
                onChange={() => toggleHandpick(id)}
              />
              {String(r.name || r.id)} ({hpIds[id].length})
            </label>
          );
        })}
      </div>
    </>
  );
  const selectionsPanel = () => (
    <>
      <h3>{i18n.selections}</h3>
      <div
        className="evo-filter-popup-selections"
        role="group"
        aria-label={i18n.selections}
      >
        {selections.map((r) => {
          const id = String(r.id);
          const active = selIds.length === 1 && selIds[0] === id;
          return (
            <button
              key={id}
              type="button"
              className={classnames({ active })}
              aria-pressed={active}
              title={r.description ? String(r.description) : undefined}
              onClick={() => applySelection(id)}
            >
              {String(r.name || r.id)}
            </button>
          );
        })}
      </div>
    </>
  );

  const values = () => {
    const list = getList(field);
    const selected = selectedValues(query, field.id);
    if (!list.length) {
      // - "Created by", "Updated by": none of the records has a user
      const who =
        field.id === "_created_by"
          ? i18n.noCreator
          : field.id === "_updated_by"
            ? i18n.noEditor
            : null;
      const records = getModel(entity)?.namePlural || "";
      return (
        <p className="evo-filter-popup-none">
          {who ? who.replace("{0}", records) : i18n.noValues}
        </p>
      );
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
                active: !showSelections && !showHandpicks && f.id === field.id,
                filtered: filters.some((flt) => flt.fieldId === f.id),
              })}
              aria-current={
                !showSelections && !showHandpicks && f.id === field.id
                  ? "true"
                  : undefined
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
        {handpicks.length > 0 && (
          <>
            {!selections.length && <hr />}
            <button
              type="button"
              className={classnames({
                active: showHandpicks,
                filtered: handpicks.some((r) => isHpChecked(String(r.id))),
              })}
              aria-current={showHandpicks ? "true" : undefined}
              onClick={() => setSelectedId(handpicksId)}
            >
              {i18n.handpicked}
            </button>
          </>
        )}
        {onSaveSelection && (
          <div className="evo-filter-popup-save">
            <button type="button" onClick={onSaveSelection}>
              <Icon name="save" theme="none" size="small" />
              {i18n.addToSelections}
            </button>
          </div>
        )}
      </nav>
      {showSelections ? (
        <div className="evo-filter-popup-field">{selectionsPanel()}</div>
      ) : showHandpicks ? (
        <div className="evo-filter-popup-field">{handpicksPanel()}</div>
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
