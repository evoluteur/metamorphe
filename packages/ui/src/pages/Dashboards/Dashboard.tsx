// Evolutility-UI-React :: pages/Dashboards/Dashboard.tsx
// One dashboard (record of "dashboard", table "evol_dashboard"): its graphs
// (records of "dashboard_graph") side by side, in its number of columns,
// each graph w/ its width (in columns), type and filters.
// Filters of the dashboard: one filters bar for each object of its graphs,
// applied to all the graphs of that object (on top of their own filters;
// for the same field, the dashboard filter wins). Kept in the url as
// "f.{object}={filters}".
// Editors: the setup icon (top right) shows an "x" on the graphs, to remove
// them from the dashboard (after a confirmation), and lets them be moved
// (drag and drop) and resized (drag their right edge, by column). The new
// layout is saved right away (positions and widths of the graphs).
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import classnames from "classnames";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { i18n_actions, i18n_charts, i18n_dashboard as i18n } from "i18n/i18n";
import { getModel, useModelsVersion } from "utils/moMa";
import { capitalize, evoPath } from "utils/format";
import { useCan } from "utils/session";
import url from "utils/url";
import { useDeleteOne, useMany, useOne } from "dao/queries";
import { updateOne } from "dao/dao";
import {
  clampWidth,
  layoutChanges,
  layoutOf,
  moveGraph,
  type DashboardLayout,
} from "./dashboardLayout";
import ErrorBoundary from "components/ErrorBoundary";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import Button from "components/ui/Button/Button";
import Modal from "components/ui/Modal/Modal";
import Chart from "components/views/analytics/Charts/Chart";
import FiltersBar from "components/views/many/shared/FiltersBar/FiltersBar";
import type { ChartType } from "components/views/analytics/Charts/chartProps";
import type { RecordData } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./Dashboard.scss";

// - names of the chart types (table "evol_chart_type": 1 Bars, 2 Pie, 3 Table)
const chartTypeOf: Record<string, ChartType> = {
  "1": "bars",
  "2": "pie",
  "3": "table",
};
// - url param of the filters of the dashboard for an object ("f.task")
const filtersParam = "f.";
const lovId = (v: unknown) =>
  String((v as { id?: unknown } | null)?.id ?? v ?? "");

// - filters of the dashboard for one object: a filters bar w/ the filter
// - button (icon and object name) first, then the chips of its filters
const DashboardFilter = ({
  entity,
  query,
  onChange,
}: {
  entity: string;
  query: ManyQueryOptions;
  onChange: (q: ManyQueryOptions) => void;
}) => {
  const m = getModel(entity);
  if (!m) return null;
  return (
    <div className="evo-dashboard-filter">
      <FiltersBar
        entity={entity}
        model={m}
        view="charts"
        noSearch
        addLabel={capitalize(m.namePlural || m.title)}
        query={query}
        onChange={onChange}
      />
    </div>
  );
};

// - one graph of the dashboard
interface SetupProps {
  /** "x" to remove the graph */
  onRemove: () => void;
  onDragStart: (e: DragEvent) => void;
  onDragEnd: () => void;
  onDragOver: (e: DragEvent) => void;
  onDrop: (e: DragEvent) => void;
  onResizeStart: (e: ReactPointerEvent) => void;
  onResizeKey: (e: KeyboardEvent) => void;
  dragged: boolean;
  dropBefore: boolean;
  dropAfter: boolean;
}

const DashboardGraph = ({
  graph,
  columns,
  span,
  setup,
  filters,
}: {
  graph: RecordData;
  /** Filters of the dashboard for the object of the graph */
  filters?: ManyQueryOptions;
  columns: number;
  /** Width in columns */
  span: number;
  /** Setup mode (editors) */
  setup?: SetupProps;
}) => {
  const m = getModel(String(graph.entity ?? ""));
  const f = m?.fieldsH?.[String(graph.field ?? "")];
  // - filters of the graph: in the list of the graphs ("inMany"), or, w/ a
  // - model not migrated yet (034), from the graph record itself
  const inList = "filters" in graph;
  const { data: full } = useOne(
    inList ? "" : "dashboard_graph",
    inList ? "" : String(graph.id),
  );
  const graphFilters = inList ? graph.filters : full?.filters;
  const style = { gridColumn: `span ${span}` };
  const title = String(graph.title ?? "");
  const css = classnames("evo-dashboard-graph", {
    "in-setup": !!setup,
    dragged: setup?.dragged,
    "drop-before": setup?.dropBefore,
    "drop-after": setup?.dropAfter,
  });
  const boxProps = setup
    ? {
        draggable: true,
        onDragStart: setup.onDragStart,
        onDragEnd: setup.onDragEnd,
        onDragOver: setup.onDragOver,
        onDrop: setup.onDrop,
        "data-testid": "graph-" + graph.id,
      }
    : { "data-testid": "graph-" + graph.id };
  const setupTools = setup && (
    <>
      <span className="evo-dashboard-width">
        {span}/{columns}
      </span>
      <div
        className="evo-dashboard-resize"
        role="slider"
        tabIndex={0}
        aria-label={i18n.width.replace("{0}", title)}
        aria-valuemin={1}
        aria-valuemax={columns}
        aria-valuenow={span}
        onPointerDown={setup.onResizeStart}
        onKeyDown={setup.onResizeKey}
      />
    </>
  );
  const removeButton = setup && (
    <button
      type="button"
      className="evo-dashboard-remove"
      aria-label={i18n.removeGraph.replace("{0}", String(graph.title ?? ""))}
      title={i18n.removeGraph.replace("{0}", String(graph.title ?? ""))}
      onClick={setup.onRemove}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
  if (!m || !f) {
    return (
      <div className={css} style={style} {...boxProps}>
        {removeButton}
        {setupTools}
        <Alert
          type="warning"
          title={String(graph.title ?? "")}
          message={i18n.badGraph
            .replace("{0}", String(graph.entity ?? ""))
            .replace("{1}", String(graph.field ?? ""))}
        />
      </div>
    );
  }
  const query = {
    ...(url.parseQuery(String(graphFilters ?? "")) || {}),
    ...filters,
  } as ManyQueryOptions;
  return (
    <div className={css} style={style} {...boxProps}>
      {removeButton}
      {setupTools}
      {!inList && !full ? (
        <Spinner />
      ) : (
        <Chart
          entity={m.id}
          field={f}
          title={String(graph.title || f.label)}
          query={query}
          chartType={chartTypeOf[lovId(graph.chartType)] || "bars"}
          size={span > 1 || columns === 1 ? "large" : "small"}
          className="panel"
        />
      )}
    </div>
  );
};

const Dashboard = () => {
  useModelsVersion(); // - re-render when the models change
  const { id = "" } = useParams<{ id: string }>();
  const canEdit = useCan("editor");
  // - setup mode (editors): an "x" on the graphs to remove them
  const [setup, setSetup] = useState(false);
  const [toRemove, setToRemove] = useState<RecordData | null>(null);
  // - setup mode: layout being changed (null: as saved)
  const [draft, setDraft] = useState<DashboardLayout | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const resizing = useRef(false);
  // - filters of the dashboard (by object), in the url
  const [searchParams, setSearchParams] = useSearchParams();
  const filtersOf = (entity: string) =>
    (url.parseQuery(searchParams.get(filtersParam + entity)) ||
      {}) as ManyQueryOptions;
  const setFilters = (entity: string, q: ManyQueryOptions) => {
    const next = new URLSearchParams(searchParams);
    const qs = url.querySearch(q);
    if (qs) next.set(filtersParam + entity, qs);
    else next.delete(filtersParam + entity);
    setSearchParams(next, { replace: true });
  };
  const queryClient = useQueryClient();
  const deleteGraph = useDeleteOne("dashboard_graph");
  const removeGraph = () => {
    if (!toRemove) return;
    deleteGraph.mutate(String(toRemove.id), {
      onSuccess: () => toast.success(i18n.removed),
      onError: (err) => toast.error(err.message),
      onSettled: () => setToRemove(null),
    });
  };
  const ok = !!getModel("dashboard") && !!getModel("dashboard_graph");
  const {
    data: dashboard,
    isLoading,
    error,
  } = useOne(ok ? "dashboard" : "", id);
  const { data: graphs } = useMany(ok ? "dashboard_graph" : "", {
    dashboard: "in." + id,
    order: "position.asc",
    pageSize: 100,
  });
  const name = String(dashboard?.name ?? "");
  const rows = graphs?.rows || [];
  // - objects of the graphs (once each, in the order of the graphs)
  const entities = [...new Set(rows.map((g) => String(g.entity ?? "")))].filter(
    (e) => !!getModel(e),
  );
  const columns = Math.min(4, Math.max(1, Number(dashboard?.columns) || 2));

  // - layout shown: the draft (setup), w/ the graphs added or removed since
  const saved = layoutOf(rows);
  const layout: DashboardLayout = draft
    ? {
        order: [
          ...draft.order.filter((gid) => saved.order.includes(gid)),
          ...saved.order.filter((gid) => !draft.order.includes(gid)),
        ],
        widths: { ...saved.widths, ...draft.widths },
      }
    : saved;
  const spanOf = (gid: string) => clampWidth(layout.widths[gid] || 1, columns);

  // - saves the changes of the layout (positions and widths of the graphs)
  const saveLayout = async (next: DashboardLayout) => {
    setDraft(next);
    const changes = layoutChanges(rows, next);
    try {
      await Promise.all(
        Object.entries(changes).map(([gid, c]) =>
          updateOne("dashboard_graph", gid, c),
        ),
      );
      if (Object.keys(changes).length) {
        queryClient.invalidateQueries({
          queryKey: ["evol", "dashboard_graph"],
        });
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };
  const toggleSetup = () => {
    setSetup(!setup);
    setDraft(null);
  };

  // - move (drag and drop): before or after the graph under the pointer
  const onDragOver = (e: DragEvent, index: number) => {
    if (!dragged) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const after = rect.width > 0 && e.clientX > rect.left + rect.width / 2;
    const target = after ? index + 1 : index;
    if (target !== dropIndex) setDropIndex(target);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    if (dragged && dropIndex !== null) {
      const order = moveGraph(layout.order, dragged, dropIndex);
      if (order.join() !== layout.order.join()) {
        saveLayout({ ...layout, order });
      }
    }
    setDragged(null);
    setDropIndex(null);
  };

  // - resize: drag the right edge (by column), saved when released
  const onResizeStart = (e: ReactPointerEvent, gid: string) => {
    e.preventDefault();
    e.stopPropagation();
    const grid = (e.currentTarget as HTMLElement).closest(
      ".evo-dashboard-grid",
    );
    const gridWidth = grid?.getBoundingClientRect().width || 0;
    if (!gridWidth) return;
    const startX = e.clientX;
    const start = spanOf(gid);
    const colWidth = gridWidth / columns;
    let current = layout;
    resizing.current = true;
    const onMove = (ev: PointerEvent) => {
      const w = clampWidth(start + (ev.clientX - startX) / colWidth, columns);
      if (w !== current.widths[gid]) {
        current = { ...current, widths: { ...current.widths, [gid]: w } };
        setDraft(current);
      }
    };
    const onUp = () => {
      resizing.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      saveLayout(current);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  // - keyboard: arrows left/right on the edge
  const onResizeKey = (e: KeyboardEvent, gid: string) => {
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!delta) return;
    e.preventDefault();
    const w = clampWidth(spanOf(gid) + delta, columns);
    if (w !== spanOf(gid)) {
      saveLayout({ ...layout, widths: { ...layout.widths, [gid]: w } });
    }
  };

  const setupOf = (g: RecordData, index: number): SetupProps | undefined => {
    if (!canEdit || !setup) return undefined;
    const gid = String(g.id);
    return {
      onRemove: () => setToRemove(g),
      onDragStart: (e) => {
        if (resizing.current) {
          e.preventDefault();
          return;
        }
        e.dataTransfer?.setData("text/plain", gid);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
        setDragged(gid);
      },
      onDragEnd: () => {
        setDragged(null);
        setDropIndex(null);
      },
      onDragOver: (e) => onDragOver(e, index),
      onDrop,
      onResizeStart: (e) => onResizeStart(e, gid),
      onResizeKey: (e) => onResizeKey(e, gid),
      dragged: dragged === gid,
      dropBefore: !!dragged && dropIndex === index,
      dropAfter:
        !!dragged &&
        dropIndex === index + 1 &&
        index === layout.order.length - 1,
    };
  };

  useEffect(() => {
    if (name) document.title = name;
  }, [name]);

  if (!ok) {
    return (
      <div className="evo-dashboard">
        <Alert type="info" message={i18n.notSetUp} />
      </div>
    );
  }
  if (isLoading) return <Spinner />;
  if (error || !dashboard) {
    return (
      <div className="evo-dashboard">
        <Alert
          type="danger"
          title={i18n_charts.noData}
          message={error?.message || i18n.notFound}
        />
      </div>
    );
  }

  return (
    <div className="evo-dashboard">
      <div className="evo-dashboard-header">
        <h1 className="page-title">{name}</h1>
        {canEdit && (
          <div className="evo-dashboard-links">
            <Link to="/dashboards/graph">{i18n.addGraph}</Link>
            <Link to={`/${evoPath}/dashboard/edit/${id}`}>{i18n.edit}</Link>
            <button
              type="button"
              className="evo-dashboard-setup"
              aria-label={i18n.setup}
              title={i18n.setup}
              aria-pressed={setup}
              onClick={toggleSetup}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {dashboard.description ? (
        <p className="evo-dashboard-description">
          {String(dashboard.description)}
        </p>
      ) : null}
      {canEdit && setup && rows.length > 0 && (
        <p className="evo-dashboard-help">{i18n.setupHelp}</p>
      )}
      {entities.length > 0 && (
        <div className="evo-dashboard-filters">
          {entities.map((e) => (
            <DashboardFilter
              key={e}
              entity={e}
              query={filtersOf(e)}
              onChange={(q) => setFilters(e, q)}
            />
          ))}
        </div>
      )}
      {rows.length === 0 ? (
        <Alert type="info" message={i18n.empty} />
      ) : (
        <ErrorBoundary>
          <div
            className="evo-dashboard-grid"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {layout.order.map((gid, index) => {
              const g = rows.find((x) => String(x.id) === gid);
              return g ? (
                <DashboardGraph
                  key={gid}
                  graph={g}
                  columns={columns}
                  span={spanOf(gid)}
                  setup={setupOf(g, index)}
                  filters={filtersOf(String(g.entity ?? ""))}
                />
              ) : null;
            })}
          </div>
        </ErrorBoundary>
      )}
      {toRemove && (
        <Modal
          isOpen
          onClose={() => setToRemove(null)}
          title={i18n.removeTitle}
          width={380}
          footer={
            <>
              <Button
                label={i18n_actions.cancel}
                onClick={() => setToRemove(null)}
              />
              <Button
                type="primary"
                label={i18n_actions.ok}
                onClick={removeGraph}
              />
            </>
          }
        >
          {i18n.removeConfirm.replace("{0}", String(toRemove.title ?? ""))}
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;
