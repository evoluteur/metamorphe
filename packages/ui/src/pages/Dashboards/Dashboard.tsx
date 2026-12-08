// Evolutility-UI-React :: pages/Dashboards/Dashboard.tsx
// One dashboard (record of "dashboard", table "evol_dashboard"): its graphs
// (records of "dashboard_graph") side by side, in its number of columns,
// each graph w/ its width (in columns), type and filters.
// Filters of the dashboard: one filters bar for each object of its graphs,
// applied to all the graphs of that object (on top of their own filters;
// for the same field, the dashboard filter wins). Kept in the url as
// "f.{object}={filters}".
// A graph can also be the network of an app (no filters apply to it).
// Editors: the setup icon (top right) shows a bar w/ Cancel and Save on top,
// an "x" on the graphs to remove them from the dashboard, lets their titles
// be edited inline, and lets them be moved (drag and drop) and resized (drag
// their right edge, by column). The changes are kept as a draft until Save
// (Cancel: dropped).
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
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  i18n_actions,
  i18n_charts,
  i18n_dashboard as i18n,
  i18n_filters,
  i18n_graph,
} from "i18n/i18n";
import { getModel, useModelsVersion } from "utils/moMa";
import { capitalize, evoPath } from "utils/format";
import { useCan } from "utils/session";
import url from "utils/url";
import { useMany, useOne } from "dao/queries";
import { deleteOne, updateOne } from "dao/dao";
import {
  clampWidth,
  layoutChanges,
  layoutOf,
  moveGraph,
  networkGraph,
  type DashboardLayout,
} from "./dashboardLayout";
import ErrorBoundary from "components/ErrorBoundary";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import Button from "components/ui/Button/Button";
import Chart from "components/views/analytics/Charts/Chart";
import Network from "components/views/analytics/Network/Network";
import FiltersBar from "components/views/many/shared/FiltersBar/FiltersBar";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import { chartCountFields, fieldInGraph, isChartCount } from "utils/dico";
import { addGraphTo } from "./AddToDashboard";
import { graphWorlds, worldLabel } from "./Graph";
import {
  chartTypes,
  type ChartType,
} from "components/views/analytics/Charts/chartProps";
import { lcRead } from "utils/localStorage";
import type { Model, RecordData } from "types/model";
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
        noClearAll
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
  /** New title of the graph (edited inline) */
  onRename: (title: string) => void;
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

// - title of a graph in the setup mode: an input, saved on Enter or blur
// - (Escape: back to the saved title)
const GraphTitleInput = ({
  title,
  onRename,
  onEditing,
}: {
  title: string;
  onRename: (title: string) => void;
  /** true while the input has the focus (the graph is not draggable then) */
  onEditing: (editing: boolean) => void;
}) => {
  const [value, setValue] = useState(title);
  const [prev, setPrev] = useState(title);
  // - saved title changed (ex: after the save): shown
  if (title !== prev) {
    setPrev(title);
    setValue(title);
  }
  const save = () => {
    const v = value.trim();
    if (v && v !== title) onRename(v);
    else setValue(title);
  };
  return (
    <input
      type="text"
      className="evo-dashboard-title"
      value={value}
      maxLength={200}
      aria-label={i18n.graphTitle}
      onChange={(e) => setValue(e.target.value)}
      onFocus={() => onEditing(true)}
      onBlur={() => {
        onEditing(false);
        save();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        else if (e.key === "Escape") {
          setValue(title);
          // - blur after the reset (no save)
          setTimeout(() => (e.target as HTMLInputElement).blur());
        }
      }}
    />
  );
};

const DashboardGraph = ({
  graph,
  columns,
  span,
  setup,
  filters,
  titleDraft,
}: {
  graph: RecordData;
  /** Filters of the dashboard for the object of the graph */
  filters?: ManyQueryOptions;
  columns: number;
  /** Width in columns */
  span: number;
  /** Setup mode (editors) */
  setup?: SetupProps;
  /** Title edited (setup mode, not saved yet) */
  titleDraft?: string;
}) => {
  const m = getModel(String(graph.entity ?? ""));
  const fid = String(graph.field ?? "");
  // - a field, or the number of records of a collection ("_count_tracks")
  const f =
    m?.fieldsH?.[fid] ||
    chartCountFields(m, (t) => i18n_charts.countOf.replace("{0}", t)).find(
      (cf) => cf.id === fid,
    );
  // - filters of the graph: in the list of the graphs ("inMany"), or, w/ a
  // - model not migrated yet (034), from the graph record itself
  const inList = "filters" in graph;
  const { data: full } = useOne(
    inList ? "" : "dashboard_graph",
    inList ? "" : String(graph.id),
  );
  const graphFilters = inList ? graph.filters : full?.filters;
  // - type picked for this graph (bars, pie, table), remembered in the browser
  const typeKey = `dashboard-graph-${graph.id}-type`;
  const style = { gridColumn: `span ${span}` };
  const title = titleDraft ?? String(graph.title ?? "");
  // - title being edited: the graph is not draggable (text selection)
  const [editing, setEditing] = useState(false);
  const css = classnames("evo-dashboard-graph", {
    "in-setup": !!setup,
    dragged: setup?.dragged,
    "drop-before": setup?.dropBefore,
    "drop-after": setup?.dropAfter,
  });
  const boxProps = setup
    ? {
        draggable: !editing,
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
      aria-label={i18n.removeGraph.replace("{0}", title)}
      title={i18n.removeGraph.replace("{0}", title)}
      onClick={setup.onRemove}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
  // - title (an input in the setup mode)
  const titleOf = (fallback: string) =>
    setup ? (
      <GraphTitleInput
        title={title || fallback}
        onRename={setup.onRename}
        onEditing={setEditing}
      />
    ) : (
      title || fallback
    );
  // - network of an app (its "field"; "-": the objects w/o an app), no
  // - filters
  if (graph.entity === networkGraph) {
    const world = graph.field === "-" ? "" : String(graph.field ?? "");
    return (
      <div className={css} style={style} {...boxProps}>
        {removeButton}
        {setupTools}
        <div
          className={classnames(
            "chart-card panel evo-dashboard-network",
            "size-" + (span > 1 || columns === 1 ? "large" : "small"),
          )}
        >
          <div className="chart-content">
            <h2 className="panel-title">{titleOf(i18n_graph.network)}</h2>
            <Network world={world} compact />
          </div>
        </div>
      </div>
    );
  }
  if (!m || !f) {
    return (
      <div className={css} style={style} {...boxProps}>
        {removeButton}
        {setupTools}
        <Alert
          type="warning"
          title={title}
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
          title={titleOf(f.label)}
          query={query}
          chartType={
            (chartTypes.find((t) => t === lcRead(typeKey)) as
              ChartType | undefined) ||
            chartTypeOf[lovId(graph.chartType)] ||
            "bars"
          }
          storageKey={typeKey}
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
  // - setup mode (editors): changes kept as a draft until Save
  const [setup, setSetup] = useState(false);
  // - setup mode: layout being changed (null: as saved)
  const [draft, setDraft] = useState<DashboardLayout | null>(null);
  // - setup mode: new titles (by graph id) and graphs removed
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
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
  // - "Clear all": the filters of all the objects (one button for all bars)
  const hasFilters = (entities: string[]) =>
    entities.some((e) => searchParams.has(filtersParam + e));
  const clearAllFilters = (entities: string[]) => {
    const next = new URLSearchParams(searchParams);
    entities.forEach((e) => next.delete(filtersParam + e));
    setSearchParams(next, { replace: true });
  };
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // - "Add a graph": a menu of the worlds > their objects > the fields of
  //   the graphs (as on the Graph page), and the network of each world;
  //   a click adds the graph at the end of the dashboard
  const addGraph = async (
    g: Parameters<typeof addGraphTo>[1],
  ): Promise<void> => {
    if (!id) return;
    try {
      await addGraphTo(id, g);
      queryClient.invalidateQueries({ queryKey: ["evol"] });
      toast.success(i18n_graph.added.replace("{0}", String(name ?? "")));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };
  const addGraphItems = (): ActionMenuItem[] => {
    const worldItem = (world: string, models: Model[]): ActionMenuItem => ({
      id: "w-" + (world || "-"),
      label: worldLabel(world),
      items: [
        ...models
          .map((m) => ({
            m,
            // - its fields, and the number of records of its collections
            // - ("by Albums": the number of albums of each artist)
            fields: [
              ...m.fields.filter(fieldInGraph),
              ...chartCountFields(m, (t) => t),
            ],
          }))
          .filter((x) => x.fields.length > 0)
          .map(({ m, fields }) => ({
            id: "o-" + m.id,
            label: capitalize(m.namePlural || m.title || m.id),
            items: fields.map((f, idx) => ({
              id: "f-" + f.id,
              // - "by Priority", "by Albums"
              label: i18n.byField.replace("{0}", f.labelCharts || f.label),
              separator:
                isChartCount(f) && idx > 0 && !isChartCount(fields[idx - 1]),
              onClick: () =>
                addGraph({
                  model: m,
                  field: f,
                  title: i18n_charts.objectByField
                    .replace("{0}", capitalize(m.namePlural))
                    .replace(
                      "{1}",
                      isChartCount(f)
                        ? i18n_charts.countOf.replace("{0}", f.label)
                        : f.labelCharts || f.label,
                    ),
                }),
            })),
          })),
        {
          id: "network",
          label: i18n_graph.network,
          separator: true,
          onClick: () =>
            addGraph({
              network: world,
              title: i18n_graph.networkTitle.replace("{0}", worldLabel(world)),
            }),
        },
      ],
    });
    return [
      ...graphWorlds().map((w) => worldItem(w.world, w.models)),
      // - filters, split by... : on the Graph page
      {
        id: "graph-page",
        label: i18n.addGraphMore,
        group: "more",
        onClick: () => navigate("/dashboards/graph"),
      },
    ];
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
  // - (w/o the graphs removed in the draft)
  const saved = layoutOf(rows);
  const shown = draft
    ? {
        order: [
          ...draft.order.filter((gid) => saved.order.includes(gid)),
          ...saved.order.filter((gid) => !draft.order.includes(gid)),
        ],
        widths: { ...saved.widths, ...draft.widths },
      }
    : saved;
  const layout: DashboardLayout = {
    ...shown,
    order: shown.order.filter((gid) => !removed.includes(gid)),
  };
  const spanOf = (gid: string) => clampWidth(layout.widths[gid] || 1, columns);

  // - changes of the layout (positions and widths of the graphs): draft
  const saveLayout = (next: DashboardLayout) => setDraft(next);
  const renameGraph = (gid: string, title: string) =>
    setTitles((t) => ({ ...t, [gid]: title }));
  const resetDraft = () => {
    setDraft(null);
    setTitles({});
    setRemoved([]);
  };
  const toggleSetup = () => {
    setSetup(!setup);
    resetDraft();
  };
  // - saves the draft: graphs removed, then positions, widths and titles
  const saveSetup = async () => {
    const changes: Record<string, RecordData> = layoutChanges(rows, layout);
    Object.entries(titles).forEach(([gid, title]) => {
      const row = rows.find((g) => String(g.id) === gid);
      if (row && !removed.includes(gid) && title !== String(row.title ?? "")) {
        changes[gid] = { ...changes[gid], title };
      }
    });
    if (!removed.length && !Object.keys(changes).length) {
      toggleSetup();
      return;
    }
    setSaving(true);
    try {
      await Promise.all(
        removed.map((gid) => deleteOne("dashboard_graph", gid)),
      );
      await Promise.all(
        Object.entries(changes).map(([gid, c]) =>
          updateOne("dashboard_graph", gid, c),
        ),
      );
      await queryClient.invalidateQueries({
        queryKey: ["evol", "dashboard_graph"],
      });
      toast.success(i18n.saved);
      setSetup(false);
      resetDraft();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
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
      onRemove: () => setRemoved((r) => [...r, gid]),
      onRename: (title) => renameGraph(gid, title),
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
            <ActionMenu
              label={i18n.addGraph}
              buttonText={i18n.addGraph}
              items={addGraphItems()}
            />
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
      {canEdit && setup && (
        <div className="evo-dashboard-bar noprint" role="toolbar">
          <span>{i18n.setupHelp}</span>
          <Button
            type="default"
            label={i18n_actions.cancel}
            onClick={toggleSetup}
          />
          <Button
            type="primary"
            icon="save"
            label={i18n_actions.save}
            onClick={saving ? null : saveSetup}
          />
        </div>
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
          {hasFilters(entities) && (
            <button
              type="button"
              className="evo-filters-clear"
              onClick={() => clearAllFilters(entities)}
            >
              {i18n_filters.clearAll}
            </button>
          )}
        </div>
      )}
      {layout.order.length === 0 ? (
        <Alert type="info" message={i18n.empty} />
      ) : (
        <ErrorBoundary>
          <div
            className="evo-dashboard-grid"
            style={{
              // - graphs: 250px wide at least
              gridTemplateColumns: `repeat(${columns}, minmax(250px, 1fr))`,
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
                  titleDraft={titles[gid]}
                />
              ) : null;
            })}
          </div>
        </ErrorBoundary>
      )}
    </div>
  );
};

export default Dashboard;
