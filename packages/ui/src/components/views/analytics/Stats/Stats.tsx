// Evolutility-UI-React :: /views/many/Stats.tsx

// Stats view to display records count, and other aggregations
// like min, max, average... for numeric fields

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getModel } from "utils/moMa";
import { i18n_stats } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import { useLOVs, useStats } from "dao/queries";
import { numString, pixPath } from "utils/format";
import url from "utils/url";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import FiltersBar from "components/views/many/shared/FiltersBar/FiltersBar";
import Spinner from "components/ui/Spinner/Spinner";
import Alert from "components/ui/Alert/Alert";
import FieldValue from "components/Field/browse/FieldValue";
import PercentBar from "./PercentBar";
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";
// #endregion

import "./Stats.scss";

// #region ---------------- Helpers ----------------
// TODO:
// const { withTimestamp } = config;
const withTimestamp = false; // not implemented in Stats yet

const fieldTitle = (f: Field) => (
  <>
    <h2 className="stat-field-title">{f.label}</h2>
    <div className="stat-field-id">
      {f.type}
      {f.required && <span className="field-required">*</span>}
    </div>
  </>
);

const statValue = (field: Field, stat: string, value: any, pc: number) => {
  if (stat === "nulls") {
    return (
      <>
        {value}
        <span>{"(" + numString(pc) + "%)"}</span>
      </>
    );
  } else if (
    stat === "min" ||
    stat === "max" ||
    (field.type === ft.money && stat === "avg")
  ) {
    return <FieldValue fieldDef={field} value={value} />;
  }
  return value;
};

// - first values of the list of a lov field
const LIST_MAX = 20;

const lovValues = (list: LovListItem[], f: Field) => (
  <div className="stat-list">
    <ul>
      {list.slice(0, LIST_MAX).map((item) => (
        <li key={item.id}>
          {f.lovIcon && item.icon && (
            <img className="lov-icon" src={pixPath + item.icon} alt="" />
          )}
          {item.text}
        </li>
      ))}
    </ul>
    {list.length > LIST_MAX && (
      <span className="stat-list-more">
        {i18n_stats.moreItems.replace("{0}", String(list.length - LIST_MAX))}
      </span>
    )}
  </div>
);

const statsField = (
  d: any,
  f: Field,
  total: number,
  lovs?: Record<string, LovListItem[]>,
) => {
  const pc = (100 * d.nulls) / total;
  const list = f.type === ft.lov ? f.list || lovs?.[f.id] : undefined;
  return (
    <div key={f.id} className="f-stats panel">
      {fieldTitle(f)}
      <PercentBar percent={pc} />
      <div className="stat-values">
        {Object.keys(d).map((stat) => (
          <div key={stat}>
            <label>{i18n_stats[stat]}</label>
            {statValue(f, stat, d[stat], pc)}
          </div>
        ))}
        {list && (
          <div>
            <label>{i18n_stats.cardinality}</label>
            {list.length}
          </div>
        )}
      </div>
      {list && list.length > 0 && lovValues(list, f)}
    </div>
  );
};
// #endregion

const Stats = () => {
  const { entity } = useParams<{ entity: string }>();
  const model = getModel(entity);
  const title = i18n_stats.statsTitle.replace("{0}", model?.title || "");
  // - filters and search (from the URL), as in the List view
  const { search } = useLocation();
  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );
  const { data, isLoading, error } = useStats(entity as string, query);
  // - lists of values of lov fields (when not in the model already)
  const { data: lovs } = useLOVs(entity as string, model?._lovNoList);
  // - field selected in the left nav (defaults to the first one)
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (data) {
      window.scrollTo(0, 0);
    }
  }, [data]);

  let body;
  if (isLoading) {
    body = <Spinner />;
  } else if (error) {
    body = <Alert title="Server Error" message={error.message} />;
  } else if (!model) {
    body = <Alert title={i18n_stats.noData} message={i18n_stats.emptyData} />;
  } else if (data?.count === 0) {
    body = (
      <Alert
        type="info"
        title={i18n_stats.noData}
        message={i18n_stats.emptyData}
      />
    );
  } else if (data) {
    const recCount = i18n_stats.metaCount
      .replace("{0}", String(data.count))
      .replace("{1}", String(model.fields.length));
    //.replace("{2}", model?.collections.length || 0)
    const statFields = model.fields.filter((f) => data[f.id] !== undefined);
    const curField =
      statFields.find((f) => f.id === selectedId) || statFields[0];
    body = (
      <div className="evol-stats">
        <div className="cols-2">
          <div className="label-count">
            {recCount}
            {withTimestamp && (
              <label className="evo-label">
                {data.updated_at_week_count || "No"} {i18n_stats.weekUpdates}
              </label>
            )}
          </div>
          {withTimestamp &&
            (data.updated_at_max !== "N/A" ||
              data.created_at_min !== "N/A") && (
              <div>
                <div className="stat-field">
                  <span>{i18n_stats.lastUpdate}:</span>
                  {data.updated_at_max}
                </div>
                <div className="stat-field">
                  <span>{i18n_stats.firstInsert}:</span>
                  {data.created_at_min}
                </div>
              </div>
            )}
        </div>
        {statFields.length > 0 && (
          <div className="stats-fields">
            <nav className="stats-nav" aria-label={i18n_stats.fields}>
              {statFields.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={f.id === curField?.id ? "active" : undefined}
                  aria-current={f.id === curField?.id ? "true" : undefined}
                  onClick={() => setSelectedId(f.id)}
                >
                  <span className="stats-nav-label">{f.label}</span>
                  <span className="stats-nav-type">{f.type}</span>
                </button>
              ))}
            </nav>
            {curField &&
              statsField(data[curField.id], curField, data.count, lovs)}
          </div>
        )}
      </div>
    );
  }
  return (
    <>
      <ViewHeader entity={entity as string} title={title} view="stats" />
      {model && (
        <FiltersBar
          key={entity}
          entity={entity as string}
          model={model}
          view="stats"
          query={query}
        />
      )}
      {body}
    </>
  );
};

export default Stats;
