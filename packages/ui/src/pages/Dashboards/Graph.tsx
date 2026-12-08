// Evolutility-UI-React :: pages/Dashboards/Graph.tsx
// Page "Graph" of the Dashboards section (everyone): pick a world (app), an
// object of it and a field to chart, and see the graph (its toggle switches
// between Bars, Pie and Table), w/ filters and search like the List view.
// All in the url, so the page can be shared or bookmarked:
// /dashboards/graph/{world}/{object}/{field}?{filters} ("-": no world).
// View "Graph" of an object (w/ "entity"): the same, for this object only
// (no app and object choices): /{evoPath}/{object}/graph/{field}?{filters}.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { i18n_charts, i18n_graph as i18n, i18n_nav } from "i18n/i18n";
import { getModel, modelsArray, useModelsVersion } from "utils/moMa";
import {
  chartCountFields,
  fieldChartBy,
  fieldInCharts,
  fieldInGraph,
  isChartCount,
} from "utils/dico";
import { capitalize, evoPath } from "utils/format";
import { lcRead, lcWrite } from "utils/localStorage";
import url from "utils/url";
import ErrorBoundary from "components/ErrorBoundary";
import Alert from "components/ui/Alert/Alert";
import Chart from "components/views/analytics/Charts/Chart";
import FiltersBar from "components/views/many/shared/FiltersBar/FiltersBar";
import Network from "components/views/analytics/Network/Network";
import AddToDashboard from "./AddToDashboard";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import {
  chartTypes,
  type ChartType,
} from "components/views/analytics/Charts/chartProps";
import {
  adminWorld,
  designerWorld,
  isDashboardsModel,
  isHiddenWorld,
} from "components/shell/SideBar/appMenus";
import type { Model } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./Graph.scss";

// - objects of the apps w/ fields to chart (not the Designer, Admin and
// - Dashboards objects), by world; "" for the objects w/o a world (last)
export const graphWorlds = (): { world: string; models: Model[] }[] => {
  const worlds: { world: string; models: Model[] }[] = [];
  modelsArray
    .filter(
      (m) =>
        !m.dataSource &&
        m.active !== false &&
        m.world !== adminWorld &&
        !isDashboardsModel(m) &&
        m.world !== designerWorld &&
        !isHiddenWorld(m.world) &&
        (m.fields.some(fieldInGraph) || chartCountFields(m, String).length > 0),
    )
    .forEach((m) => {
      const world = m.world || "";
      let w = worlds.find((x) => x.world === world);
      if (!w) {
        w = { world, models: [] };
        worlds.push(w);
      }
      w.models.push(m);
    });
  return [...worlds.filter((w) => w.world), ...worlds.filter((w) => !w.world)];
};

// - "+" next to "Group by" for a second field ("Split by"): hidden for now
// - (the code is kept; "Split by" is still shown when "_by" is in the url)
const withAddSplit = false;

// - type of graph asked in the url ("_type=pie", ex: by the chat): set as the
// - choice of the toggle of the graph, then removed from the url
export const chartTypeParam = "_type";

// - last choice of the object dropdown: the network of the world (its
// - objects, their relations and records) instead of a graph of an object
export const networkChoice = "_network";

export const worldLabel = (world: string) =>
  world ? capitalize(world) : i18n_nav.otherApps;

export interface GraphProps {
  /** Object of the view "Graph" of an object (default: page of the Dashboards) */
  entity?: string;
}

const Graph = ({ entity }: GraphProps) => {
  useModelsVersion(); // - re-render when the models change
  const objectMode = !!entity;
  const params = useParams<{ world: string; object: string; field: string }>();
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  // - second field ("Split by") asked w/ the "+" (not picked yet)
  const [byOpen, setByOpen] = useState(false);
  // - filters and search of the object (as in the List view)
  const { query, askedType } = useMemo(() => {
    const q = (url.parseQuery(search) || {}) as ManyQueryOptions;
    const t = q[chartTypeParam] as ChartType | undefined;
    delete q[chartTypeParam];
    return {
      query: q,
      askedType: t && chartTypes.includes(t) ? t : null,
    };
  }, [search]);

  const objectModel = objectMode ? getModel(entity) : null;
  const pageTitle = objectModel
    ? i18n.objectTitle.replace(
        "{0}",
        capitalize(objectModel.namePlural || objectModel.title || ""),
      )
    : i18n.title;
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  // - each choice falls back to the first possible one
  const worlds = graphWorlds();
  const worldParam = params.world === "-" ? "" : params.world;
  const w = worlds.find((x) => x.world === worldParam) || worlds[0] || null;
  const isNetwork = !objectMode && params.object === networkChoice;
  const m = objectMode
    ? objectModel || null
    : isNetwork
      ? null
      : w?.models.find((x) => x.id === params.object) || w?.models[0] || null;
  // - its fields, and the number of records of its collections ("Number of
  // - albums": the albums of each artist)
  const fields = m
    ? [
        ...m.fields.filter(fieldInGraph),
        ...chartCountFields(m, (t) => i18n_charts.countOf.replace("{0}", t)),
      ]
    : [];
  // - default: the first field of the Charts view (ex: a list of values,
  // - not a title)
  const f =
    fields.find((x) => x.id === params.field) ||
    fields.find(fieldInCharts) ||
    fields[0];
  // - second field ("_by"): the counts split by its values (stacked bars)
  // - shown w/ the "+" next to "Group by" (or when in the url)
  // - (not for the number of records of a collection)
  const byFields =
    m && !isChartCount(f)
      ? m.fields.filter((x) => fieldChartBy(x) && x.id !== f?.id)
      : [];
  const byId =
    query._by && byFields.some((x) => x.id === query._by)
      ? String(query._by)
      : "";
  const showBy = byFields.length > 0 && (!!byId || byOpen);
  // - type of graph: the last one picked in its toggle (as in the Charts
  // - view), or the one of the field
  const typeKey = m && f ? `${m.id}-charts-${f.id}` : null;
  // - "Albums by Artist"
  const graphTitle =
    m && f
      ? i18n_charts.objectByField
          .replace("{0}", capitalize(m.namePlural))
          .replace("{1}", f.labelCharts || f.label)
      : "";
  const type = (askedType ||
    (typeKey && lcRead(typeKey)) ||
    f?.chartType ||
    "bars") as ChartType;

  // - type of graph from the url: kept as the choice of the toggle (as a
  // - click on it), and removed from the url
  useEffect(() => {
    if (!askedType) return;
    if (typeKey) lcWrite(typeKey, askedType);
    const qs = url.querySearch(query);
    navigate(pathname + (qs ? "?" + qs : ""), { replace: true });
  }, [askedType, typeKey, query, pathname, navigate]);

  // - url of the page: a choice resets the ones after it (the filters are
  // - kept only when the field changes: they are for the object)
  const go = (
    world: string,
    object?: string,
    field?: string,
    q?: ManyQueryOptions,
  ) => {
    const path = objectMode
      ? [`/${evoPath}/${entity}/graph`, field].filter(Boolean).join("/")
      : ["/dashboards/graph", world || "-", object, field]
          .filter((x) => x !== undefined)
          .join("/");
    const qs = q ? url.querySearch(q) : "";
    navigate(path + (qs ? "?" + qs : ""), { replace: true });
  };
  const choose = (key: "world" | "object" | "field", value: string) => {
    if (key === "world") go(value);
    else if (key === "object") go(w?.world ?? "", value);
    // - another field: same filters
    else {
      // - same filters (not split by the new field)
      const q: ManyQueryOptions = { ...query };
      if (q._by === value) delete q._by;
      go(w?.world ?? "", m?.id, value, q);
    }
  };

  if (!objectMode && !worlds.length) {
    return (
      <div className="evo-graph-page">
        <h1 className="page-title">{i18n.title}</h1>
        <Alert
          type="info"
          title={i18n_charts.noData}
          message={i18n.noObjects}
        />
      </div>
    );
  }

  return (
    <div className="evo-graph-page">
      {/* - title, and "Add to Dashboard" on the right (the view of an
          object: its header w/ the views, "Add to Dashboard" w/ the choices) */}
      {objectMode ? (
        <ViewHeader entity={entity} title={pageTitle} view="graph" />
      ) : (
        <>
          <div className="evo-graph-header">
            <h1 className="page-title">{i18n.title}</h1>
            {m && f && (
              <AddToDashboard
                model={m}
                field={f}
                title={graphTitle}
                query={query}
              />
            )}
            {/* - network of the app: added w/o filters */}
            {isNetwork && w && (
              <AddToDashboard
                network={w.world}
                title={i18n.networkTitle.replace("{0}", worldLabel(w.world))}
              />
            )}
          </div>
          <p>{i18n.intro}</p>
        </>
      )}
      <div className="evo-graph-choices">
        {!objectMode && (
          <>
            <label>
              <span>{i18n.world}</span>
              <select
                className="form-control"
                value={w?.world ?? ""}
                onChange={(e) => choose("world", e.target.value)}
              >
                {worlds.map((x) => (
                  <option key={x.world || "-"} value={x.world}>
                    {worldLabel(x.world)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{i18n.object}</span>
              <select
                className="form-control"
                value={isNetwork ? networkChoice : (m?.id ?? "")}
                onChange={(e) => choose("object", e.target.value)}
              >
                {w?.models.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title || capitalize(x.namePlural)}
                  </option>
                ))}
                <hr />
                <option value={networkChoice}>{i18n.network}</option>
              </select>
            </label>
          </>
        )}
        {!isNetwork && (
          <label>
            <span>{i18n.field}</span>
            <select
              className="form-control"
              value={f?.id ?? ""}
              onChange={(e) => choose("field", e.target.value)}
            >
              {fields.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.labelCharts || x.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {/* - "+": a second field (the counts split by its values) */}
        {withAddSplit && !isNetwork && byFields.length > 0 && !showBy && (
          <button
            type="button"
            className="btn btn-default evo-graph-add-by"
            aria-label={i18n.addSplit}
            title={i18n.addSplit}
            onClick={() => setByOpen(true)}
          >
            +
          </button>
        )}
        {!isNetwork && showBy && (
          <label>
            <span>{i18n.splitBy}</span>
            <select
              className="form-control"
              value={byId}
              autoFocus={!byId}
              onChange={(e) => {
                const q: ManyQueryOptions = { ...query };
                if (e.target.value) q._by = e.target.value;
                else {
                  // - "(none)": back to the "+"
                  delete q._by;
                  setByOpen(false);
                }
                go(w?.world ?? "", m?.id, f?.id, q);
              }}
            >
              <option value="">{i18n.splitNone}</option>
              {byFields.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.labelCharts || x.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {objectMode && m && f && (
          <div className="evo-graph-add">
            <AddToDashboard
              model={m}
              field={f}
              title={graphTitle}
              query={query}
            />
          </div>
        )}
      </div>
      {m && !isNetwork && (
        <FiltersBar
          key={m.id}
          entity={m.id}
          model={m}
          view="charts"
          query={query}
          onChange={(q) =>
            go(w?.world ?? "", m.id, f?.id, byId ? { ...q, _by: byId } : q)
          }
        />
      )}
      {isNetwork && w && (
        <ErrorBoundary>
          <Network world={w.world} />
        </ErrorBoundary>
      )}
      {m && f && (
        <ErrorBoundary>
          <div className="evo-graph-preview">
            {/* - new chart when the object or field changes */}
            <Chart
              key={`${m.id}-${f.id}-${type}`}
              entity={m.id}
              field={f}
              title={graphTitle}
              chartType={type}
              query={query}
              size="large"
              isExpanded
              className="panel single-chart"
            />
          </div>
        </ErrorBoundary>
      )}
    </div>
  );
};

export default Graph;
