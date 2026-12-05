// Evolutility-UI-React :: /views/many/shared/FiltersBar/FiltersBar.tsx

// Filters bar for the List and Cards views: search box, one chip per filter,
// and a form to add or edit filters. Filters are kept in the URL.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { i18n_filters as i18n, i18n_actions } from "i18n/i18n";
import url from "utils/url";
import { fieldTypes as ft } from "utils/dico";
import {
  clearFilters,
  filterFields,
  tagFilterId,
  filterValueText,
  parseFilters,
  removeFilter,
  setSearch,
} from "utils/advancedFilter";
import { useLOVs, useMany } from "dao/queries";
import { removeAnySelections, selectedSelections } from "utils/selections";
import Icon from "components/ui/Icon/Icon";
import classnames from "classnames";
import FilterPopup from "../FilterPopup/FilterPopup";
import ActionMenu from "components/ui/ActionMenu/ActionMenu";
import AddToSelections from "./AddToSelections";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import type { Field, Model } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./FiltersBar.scss";

export interface FiltersBarProps {
  entity: string;
  model: Model;
  /** Active view ("list" or "cards") */
  view: string;
  /** Current query (from the URL) */
  query: ManyQueryOptions;
  /** New filters and search (default: to the url of the view) */
  onChange?: (query: ManyQueryOptions) => void;
  /** Hide the search box (default: shown) */
  noSearch?: boolean;
  /** Label of the filter button, shown w/ its icon, first in the bar
   *  (default: the icon only, after the filters) */
  addLabel?: string;
  /** Hide "Clear all" (ex: dashboards, w/ one "Clear all" for all bars) */
  noClearAll?: boolean;
}

const FiltersBar = ({
  entity,
  model,
  view,
  query,
  onChange,
  noSearch = false,
  addLabel,
  noClearAll = false,
}: FiltersBarProps) => {
  const navigate = useNavigate();
  const barRef = useRef<HTMLDivElement>(null);

  // - publish the bar height so other sticky elements (List headers) sit below it
  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--evo-filters-h", el.offsetHeight + "px"),
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--evo-filters-h");
    };
  }, []);
  // - fields of the model, then favorite, comments, tag
  const fields = useMemo(() => filterFields(model), [model]);
  // - records by their ids (ex: the records of a handpick): a chip too
  const chipFields = useMemo(
    () =>
      query.id
        ? [
            ...fields,
            { id: "id", type: ft.int, label: i18n.pickedRecords } as Field,
          ]
        : fields,
    [query.id, fields],
  );
  const filters = useMemo(
    () => parseFilters(query, chipFields),
    [query, chipFields],
  );
  // - popup of the filters (w/ the field selected when opened)
  const [popup, setPopup] = useState<{ fieldId?: string } | null>(null);
  const closePopup = useCallback(() => setPopup(null), []);

  // - search text being typed, reset when the URL changes
  const urlSearch = query.search ? String(query.search) : "";
  const [typed, setTyped] = useState<{ source: string; text: string } | null>(
    null,
  );
  const searchText = typed?.source === urlSearch ? typed.text : urlSearch;

  // - lists of values missing from the model (only fetched when needed)
  const lovIds = useMemo(
    () =>
      fields
        .filter((f) => f.type === ft.lov && !f.list?.length)
        .map((f) => f.id),
    [fields],
  );
  const needLovs =
    !!popup ||
    filters.some(
      (flt) => lovIds.includes(flt.fieldId) && flt.operator === "in",
    );
  const lovsQuery = useLOVs(entity, needLovs ? lovIds : undefined);
  const getList = (f: Field) =>
    f.list?.length ? f.list : lovsQuery.data?.[f.id] || [];

  // - new filters (the popup stays open: several can be changed)
  const go = (q: ManyQueryOptions) =>
    onChange
      ? onChange(q)
      : navigate(`../${entity}/${view}?` + url.querySearch(q));

  const onSearch = (evt: FormEvent) => {
    evt.preventDefault();
    go(setSearch(query, searchText.trim()));
  };

  const fieldOf = (fid: string) => chipFields.find((x) => x.id === fid);
  const fieldLabel = (fid: string) => {
    const f = fieldOf(fid);
    return f?.labelShort || f?.label || fid;
  };
  const chipValue = (flt: (typeof filters)[number]) => {
    const f = fieldOf(flt.fieldId);
    return f ? filterValueText(flt, getList(f)) : flt.value;
  };
  // - text of the chips (ex: "Priority is any of 3 - Important"), default
  //   name of a selection saved from the filters
  const chipsText = () =>
    [
      urlSearch ? '"' + urlSearch + '"' : "",
      ...filters.map(
        (flt) =>
          fieldLabel(flt.fieldId) +
          " " +
          (flt.fieldId !== tagFilterId ? i18n[flt.operator] + " " : "") +
          chipValue(flt),
      ),
      anySel && anySelNames ? i18n.selections + " " + anySelNames : "",
    ]
      .filter(Boolean)
      .join(", ")
      .slice(0, 200);

  // - selections applied w/ OR ("_any"): one chip w/ their names
  const anySel = !!query._any;
  const { data: selData } = useMany(anySel ? "selection" : "", {
    entity: "eq." + entity,
    order: "name.asc",
    pageSize: 100,
  });
  const anySelNames = selectedSelections(query)
    .map((id) => selData?.rows?.find((r) => String(r.id) === id)?.name)
    .filter(Boolean)
    .join(" " + i18n.orWord + " ");

  // - (a tag, set by a click on a tag of a record, is one of the filters)
  const hasCriteria = !!filters.length || !!urlSearch || anySel;

  // - menu ⋯ of the filters: save them as a selection (editors)
  const canEdit = useCan("editor");
  const [addSelection, setAddSelection] = useState(false);
  const canSelect =
    canEdit && entity !== "selection" && !!getModel("selection");

  const addButton = (
    <button
      type="button"
      className={classnames("evo-filters-add", { "with-label": !!addLabel })}
      data-filter-toggle
      onClick={() => setPopup(popup ? null : {})}
      aria-label={addLabel ? undefined : i18n.addFilter}
      title={i18n.addFilter}
      aria-expanded={!!popup}
      aria-haspopup="dialog"
    >
      <Icon name="filter" theme="none" />
      {addLabel && <span>{addLabel}</span>}
    </button>
  );

  return (
    <div
      className={classnames("evo-filters-bar", { "popup-open": !!popup })}
      data-testid="filtersbar"
      ref={barRef}
    >
      <div className="evo-filters-row">
        {!noSearch && (
          <form
            className="evo-filters-search"
            onSubmit={onSearch}
            role="search"
          >
            <Icon name="search" theme="none" />
            <input
              type="search"
              className="form-control"
              aria-label={i18n_actions.search}
              placeholder={i18n_actions.searchX.replace(
                "{0}",
                model.namePlural || "",
              )}
              value={searchText}
              onChange={(evt) =>
                setTyped({ source: urlSearch, text: evt.target.value })
              }
            />
            {urlSearch && (
              <button
                type="button"
                className="evo-filters-x"
                aria-label={i18n.clearSearch}
                title={i18n.clearSearch}
                onClick={() => go(setSearch(query, ""))}
              >
                ×
              </button>
            )}
          </form>
        )}

        {addLabel && addButton}

        {/* - the filters: a chip each (a click opens the popup on it) */}
        {filters.map((flt) => {
          const label = fieldLabel(flt.fieldId);
          const valueText = chipValue(flt);
          return (
            <span
              key={flt.fieldId}
              className={classnames("evo-filter-chip", {
                active: popup?.fieldId === flt.fieldId,
              })}
            >
              <button
                type="button"
                className="evo-filter-chip-txt"
                data-filter-toggle
                onClick={() =>
                  flt.fieldId !== "id" && setPopup({ fieldId: flt.fieldId })
                }
              >
                <b>{label}</b>{" "}
                {flt.fieldId !== tagFilterId && i18n[flt.operator] + " "}
                {valueText}
              </button>
              <button
                type="button"
                className="evo-filters-x"
                aria-label={i18n.removeFilter.replace("{0}", label)}
                title={i18n.remove}
                onClick={() => go(removeFilter(query, flt.fieldId))}
              >
                ×
              </button>
            </span>
          );
        })}

        {anySel && (
          <span className="evo-filter-chip">
            <button
              type="button"
              className="evo-filter-chip-txt"
              data-filter-toggle
              onClick={() => setPopup({})}
            >
              <b>{i18n.selections}</b> {anySelNames || "..."}
            </button>
            <button
              type="button"
              className="evo-filters-x"
              aria-label={i18n.removeFilter.replace("{0}", i18n.selections)}
              title={i18n.remove}
              onClick={() => go(removeAnySelections(query))}
            >
              ×
            </button>
          </span>
        )}

        {!addLabel && addButton}

        {hasCriteria && canSelect && (
          <span className="evo-filters-menu">
            {/* - opens to the right (the button may be on the left side) */}
            <ActionMenu
              align="left"
              label={i18n.filtersMenu}
              items={[
                {
                  id: "selection",
                  label: i18n.addToSelections,
                  onClick: () => setAddSelection(true),
                },
              ]}
            />
          </span>
        )}

        {hasCriteria && !noClearAll && (
          <button
            type="button"
            className="evo-filters-clear"
            onClick={() => go(clearFilters(query))}
          >
            {i18n.clearAll}
          </button>
        )}
      </div>

      {addSelection && (
        <AddToSelections
          entity={entity}
          query={query}
          defaultName={chipsText()}
          onClose={() => setAddSelection(false)}
        />
      )}

      {popup && fields.length > 0 && (
        <FilterPopup
          key={popup.fieldId || "all"}
          entity={entity}
          fields={fields}
          query={query}
          getList={getList}
          fieldId={popup.fieldId}
          onChange={go}
          onClose={closePopup}
        />
      )}
    </div>
  );
};

export default FiltersBar;
