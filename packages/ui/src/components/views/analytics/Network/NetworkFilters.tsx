// Evolutility-UI-React :: /views/analytics/Network/NetworkFilters.tsx

// Filters of the Network page (like the filters bar of List and Cards):
// a search in all the objects, a chip per object to show or hide it, and
// filters on the fields of the objects (same form as in the List view).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo, useState, type FormEvent } from "react";
import classnames from "classnames";
import { i18n_actions, i18n_filters, i18n_network as i18n } from "i18n/i18n";
import { capitalize, pixPath } from "utils/format";
import { fieldTypes as ft } from "utils/dico";
import {
  fieldOperators,
  filterFields,
  tagFilterId,
  filterValueText,
  parseFilters,
  removeFilter,
  setFilter,
  type Filter,
} from "utils/advancedFilter";
import {
  clearNetworkFilters,
  hasNetworkFilters,
  hiddenObjects,
  objectQuery,
  setNetworkSearch,
  setObjectQuery,
  toggleObject,
} from "utils/networkFilters";
import { useLOVs } from "dao/queries";
import Icon from "components/ui/Icon/Icon";
import FilterForm from "components/views/many/shared/FiltersBar/FilterForm";
import type { Field, Model } from "types/model";

import "components/views/many/shared/FiltersBar/FiltersBar.scss";

export interface NetworkFiltersProps {
  /** Objects of the world */
  models: Model[];
  /** Url params */
  params: Record<string, string>;
  onChange: (params: Record<string, string>) => void;
}

interface Editing {
  entity: string;
  /** Field of the filter being changed (undefined: new filter) */
  fieldId?: string;
  filter: Filter;
}

const fieldLabel = (f: Field | undefined, fid: string) =>
  f?.labelShort || f?.label || fid;

const NetworkFilters = ({ models, params, onChange }: NetworkFiltersProps) => {
  const [editing, setEditing] = useState<Editing | null>(null);
  const hidden = hiddenObjects(params);
  const shown = models.filter((m) => !hidden.includes(m.id));

  // - search being typed, reset when the url changes
  const urlSearch = params.search || "";
  const [typed, setTyped] = useState<{ source: string; text: string } | null>(
    null,
  );
  const searchText = typed?.source === urlSearch ? typed.text : urlSearch;

  // - filters of each object
  const filters = useMemo(
    () =>
      models.flatMap((m) =>
        parseFilters(objectQuery(params, m.id), filterFields(m)).map((flt) => ({
          model: m,
          flt,
        })),
      ),
    [models, params],
  );

  // - lists of values of the object being filtered (if not in the model)
  const editModel = models.find((m) => m.id === editing?.entity);
  const editFields = useMemo(() => filterFields(editModel), [editModel]);
  const lovIds = editFields
    .filter((f) => f.type === ft.lov && !f.list?.length)
    .map((f) => f.id);
  const lovsQuery = useLOVs(
    editModel?.id || "",
    editModel && lovIds.length ? lovIds : undefined,
  );
  const getList = (f: Field) =>
    f.list?.length ? f.list : lovsQuery.data?.[f.id] || [];

  const go = (p: Record<string, string>) => {
    setEditing(null);
    onChange(p);
  };

  const onSearch = (evt: FormEvent) => {
    evt.preventDefault();
    go(setNetworkSearch(params, searchText.trim()));
  };

  // - new filter: the first field w/o a filter of the object
  const newFilter = (m: Model): Editing | null => {
    const used = filters
      .filter((x) => x.model.id === m.id)
      .map((x) => x.flt.fieldId);
    const fields = filterFields(m);
    const f = fields.find((x) => !used.includes(x.id)) || fields[0];
    return f
      ? {
          entity: m.id,
          filter: { fieldId: f.id, operator: fieldOperators(f)[0], value: "" },
        }
      : null;
  };

  const formFields = editing
    ? editFields.filter(
        (f) =>
          f.id === editing.fieldId ||
          !filters.some(
            (x) => x.model.id === editing.entity && x.flt.fieldId === f.id,
          ),
      )
    : [];

  return (
    <div className="evo-filters-bar net-filters" data-testid="network-filters">
      <div className="evo-filters-row">
        <form className="evo-filters-search" onSubmit={onSearch} role="search">
          <Icon name="search" theme="none" />
          <input
            type="search"
            className="form-control"
            aria-label={i18n_actions.search}
            placeholder={i18n.searchAll}
            value={searchText}
            onChange={(evt) =>
              setTyped({ source: urlSearch, text: evt.target.value })
            }
          />
          {urlSearch && (
            <button
              type="button"
              className="evo-filters-x"
              aria-label={i18n_filters.clearSearch}
              title={i18n_filters.clearSearch}
              onClick={() => go(setNetworkSearch(params, ""))}
            >
              ×
            </button>
          )}
        </form>

        {filters.map(({ model: m, flt }) => {
          const f = filterFields(m).find((x) => x.id === flt.fieldId);
          const label = `${capitalize(m.name)} · ${fieldLabel(f, flt.fieldId)}`;
          const isEdited =
            editing?.entity === m.id && editing.fieldId === flt.fieldId;
          return (
            <span
              key={m.id + "." + flt.fieldId}
              className={classnames("evo-filter-chip", { active: isEdited })}
            >
              <button
                type="button"
                className="evo-filter-chip-txt"
                onClick={() =>
                  setEditing({
                    entity: m.id,
                    fieldId: flt.fieldId,
                    filter: flt,
                  })
                }
              >
                <b>{label}</b>{" "}
                {flt.fieldId !== tagFilterId &&
                  i18n_filters[flt.operator] + " "}
                {f ? filterValueText(flt, getList(f)) : flt.value}
              </button>
              <button
                type="button"
                className="evo-filters-x"
                aria-label={i18n_filters.removeFilter.replace("{0}", label)}
                title={i18n_filters.remove}
                onClick={() =>
                  go(
                    setObjectQuery(
                      params,
                      m.id,
                      removeFilter(objectQuery(params, m.id), flt.fieldId),
                    ),
                  )
                }
              >
                ×
              </button>
            </span>
          );
        })}

        {shown.length > 0 && (
          <button
            type="button"
            className="evo-filters-add"
            onClick={() =>
              // - open: a click closes the form (toggle)
              setEditing(
                editing && !editing.fieldId ? null : newFilter(shown[0]),
              )
            }
            aria-label={i18n_filters.addFilter}
            title={i18n_filters.addFilter}
            aria-expanded={!!editing && !editing.fieldId}
          >
            <Icon name="filter" theme="none" />
          </button>
        )}

        {hasNetworkFilters(params) && (
          <button
            type="button"
            className="evo-filters-clear"
            onClick={() => go(clearNetworkFilters(params))}
          >
            {i18n_filters.clearAll}
          </button>
        )}
      </div>

      {/* - objects: click to show or hide */}
      <div
        className="evo-filters-row net-objects"
        role="group"
        aria-label={i18n.objects}
      >
        {models.map((m) => {
          const isHidden = hidden.includes(m.id);
          const label = capitalize(m.namePlural || m.name);
          return (
            <button
              key={m.id}
              type="button"
              className={classnames("evo-filter-chip net-object", {
                off: isHidden,
              })}
              aria-pressed={!isHidden}
              title={(isHidden ? i18n.showObject : i18n.hideObject).replace(
                "{0}",
                label,
              )}
              onClick={() => go(toggleObject(params, m.id))}
            >
              {m.icon && <img src={pixPath + m.icon} alt="" />}
              {label}
            </button>
          );
        })}
      </div>

      {editing && (
        <div className="net-filter-edit">
          {!editing.fieldId && (
            <label>
              {i18n.object}{" "}
              <select
                className="form-control"
                value={editing.entity}
                onChange={(e) => {
                  const m = models.find((x) => x.id === e.target.value);
                  if (m) setEditing(newFilter(m));
                }}
              >
                {shown.map((m) => (
                  <option key={m.id} value={m.id}>
                    {capitalize(m.namePlural || m.name)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {formFields.length > 0 && (
            <FilterForm
              key={editing.entity + "." + (editing.fieldId || "new")}
              fields={formFields}
              filter={editing.filter}
              getList={getList}
              onApply={(flt) =>
                go(
                  setObjectQuery(
                    params,
                    editing.entity,
                    setFilter(
                      objectQuery(params, editing.entity),
                      flt,
                      editing.fieldId,
                    ),
                  ),
                )
              }
              onCancel={() => setEditing(null)}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default NetworkFilters;
