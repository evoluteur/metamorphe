// Evolutility-UI-React :: /views/many/Calendar/Calendar.tsx
// View Calendar (models w/ a date field): the records on a month grid, by
// one of their date fields (a dropdown when there are several), w/ the
// filters and search of the other views. In the url: "_month=2026-11" and
// "_date={fieldId}" (not sent to the API). Editors: "+" on a day for a new
// record on that day. Small screens: the days w/ records, as a list.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import classnames from "classnames";
import dayjs from "dayjs";
import { i18n_actions, i18n_calendar as i18n, i18n_errors } from "i18n/i18n";
import url from "utils/url";
import { capitalize } from "utils/format";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import { calendarFields } from "utils/dicoViews";
import { recordTitle } from "utils/network";
import { openNewRecord } from "utils/newRecord";
import { useMany } from "dao/queries";
import Alert from "components/ui/Alert/Alert";
import Icon from "components/ui/Icon/Icon";
import ErrorBoundary from "components/ErrorBoundary";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import InvalidRoute from "components/views/comfort/Overview/InvalidRoute";
import FiltersBar from "../shared/FiltersBar/FiltersBar";
import { addMonths, monthGrid, monthOf, recordsByDay } from "./calendarGrid";
import type { ManyQueryOptions } from "types/api";

import "./Calendar.scss";

// - params of the view (not filters)
const monthParam = "_month";
const dateParam = "_date";
// - records shown in a day (then "+3 more", a link to the list of the day)
const maxPerDay = 4;
// - records of a month (at most)
const maxRecords = 1000;

const Calendar = () => {
  const { entity = "" } = useParams<{ entity: string }>();
  const { search } = useLocation();
  const navigate = useNavigate();
  const canAdd = useCan("editor");
  const model = getModel(entity);
  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );
  const fields = calendarFields(model);
  const field = fields.find((f) => f.id === query[dateParam]) || fields[0];
  const fieldId = field?.id;
  const month = monthOf(query[monthParam]);
  const grid = useMemo(() => monthGrid(month), [month]);

  // - the filters and search, and the days shown (w/ the weeks around)
  // - (no manual memo: the React Compiler does it)
  const apiQuery = ((): ManyQueryOptions | null => {
    if (!fieldId) return null;
    const q: ManyQueryOptions = { ...query };
    [monthParam, dateParam, "page", "order", "pageSize"].forEach(
      (k) => delete q[k],
    );
    q[fieldId] = `bw.${grid.start},${grid.end}`;
    q.order = fieldId + ".asc";
    q.pageSize = maxRecords;
    return q;
  })();
  const { data, error } = useMany(apiQuery ? entity : "", apiQuery || {});
  const rows = data && data.entity === entity ? data.rows : null;
  const byDay = rows && fieldId ? recordsByDay(rows, fieldId) : {};

  const title = i18n.title.replace(
    "{0}",
    capitalize(model?.namePlural || model?.title || ""),
  );
  useEffect(() => {
    document.title = title;
  }, [title]);

  // - another month or date field (same filters)
  const go = (changes: Record<string, string>) => {
    const q: ManyQueryOptions = { ...query, ...changes };
    navigate(`../${entity}/calendar?` + url.querySearch(q), { replace: true });
  };

  if (!model) return <InvalidRoute entity={entity} />;

  const today = dayjs().format("YYYY-MM-DD");
  const first = dayjs(month + "-01");
  const weekdays = grid.weeks[0].map((d) => dayjs(d).format("ddd"));
  // - records of a day, in the list (link "+3 more")
  const dayList = (day: string) =>
    `../${entity}/list?` +
    url.querySearch({
      ...Object.fromEntries(
        Object.entries(apiQuery || {}).filter(
          ([k]) => !["order", "pageSize"].includes(k),
        ),
      ),
      [field!.id]: "eq." + day,
    });

  return (
    <div className={"evol-many evo-calendar model_" + entity}>
      <ViewHeader
        entity={entity}
        title={title}
        count={rows ? rows.length : null}
        view="calendar"
        params={search}
      />
      <FiltersBar
        key={entity}
        entity={entity}
        model={model}
        view="calendar"
        query={query}
      />
      {!field ? (
        <Alert type="info" message={i18n.noDate} />
      ) : (
        <ErrorBoundary>
          <div className="evo-cal-bar">
            <button
              type="button"
              className="btn btn-default"
              aria-label={i18n.prev}
              title={i18n.prev}
              onClick={() => go({ [monthParam]: addMonths(month, -1) })}
            >
              ‹
            </button>
            <button
              type="button"
              className="btn btn-default"
              aria-label={i18n.next}
              title={i18n.next}
              onClick={() => go({ [monthParam]: addMonths(month, 1) })}
            >
              ›
            </button>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => go({ [monthParam]: dayjs().format("YYYY-MM") })}
            >
              {i18n.today}
            </button>
            <h2 className="evo-cal-month">{first.format("MMMM YYYY")}</h2>
            {fields.length > 1 && (
              <label className="evo-cal-field">
                <span>{i18n.by}</span>
                <select
                  className="form-control"
                  value={field.id}
                  onChange={(e) => go({ [dateParam]: e.target.value })}
                >
                  {fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {error && <Alert title={i18n_errors.error} message={error.message} />}
          <div className="evo-cal-grid" role="grid" aria-label={title}>
            <div className="evo-cal-row evo-cal-head" role="row">
              {weekdays.map((w) => (
                <div key={w} role="columnheader">
                  {w}
                </div>
              ))}
            </div>
            {grid.weeks.map((week) => (
              <div key={week[0]} className="evo-cal-row" role="row">
                {week.map((day) => {
                  const recs = byDay[day] || [];
                  const d = dayjs(day);
                  const out = d.format("YYYY-MM") !== month;
                  return (
                    <div
                      key={day}
                      role="gridcell"
                      className={classnames("evo-cal-day", {
                        "evo-cal-out": out,
                        "evo-cal-today": day === today,
                        "evo-cal-empty": !recs.length,
                      })}
                    >
                      <div className="evo-cal-date">
                        <span className="evo-cal-wday">{d.format("ddd")}</span>
                        <span className="evo-cal-num">{d.date()}</span>
                        {canAdd && !model.readOnly && (
                          <button
                            type="button"
                            className="evo-cal-add"
                            aria-label={i18n.addOn.replace(
                              "{0}",
                              d.format("ll"),
                            )}
                            title={i18n_actions.newEntity.replace(
                              "{0}",
                              model.name || "",
                            )}
                            onClick={() =>
                              openNewRecord(entity, { [field.id]: day })
                            }
                          >
                            <Icon name="add" size="small" theme="none" />
                          </button>
                        )}
                      </div>
                      {recs.slice(0, maxPerDay).map((r) => (
                        <Link
                          key={String(r.id)}
                          className="evo-cal-rec"
                          to={`../${entity}/browse/${r.id}`}
                          title={recordTitle(model, r)}
                        >
                          {recordTitle(model, r)}
                        </Link>
                      ))}
                      {recs.length > maxPerDay && (
                        <Link className="evo-cal-more" to={dayList(day)}>
                          {i18n.more.replace(
                            "{0}",
                            String(recs.length - maxPerDay),
                          )}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {rows && rows.length === 0 && (
            <p className="evo-cal-none">{i18n.none}</p>
          )}
          {rows && rows.length >= maxRecords && (
            <Alert type="warning" message={i18n.tooMany} />
          )}
        </ErrorBoundary>
      )}
    </div>
  );
};

export default Calendar;
