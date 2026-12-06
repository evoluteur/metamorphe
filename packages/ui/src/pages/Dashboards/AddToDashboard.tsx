// Evolutility-UI-React :: pages/Dashboards/AddToDashboard.tsx
// Ellipsis menu (⋮) of the page "Graph" (editors): "Add to Dashboard" w/ a
// sub-menu of the dashboards; a click adds the graph (object, field, type, filters) to one,
// as a record of "dashboard_graph" (its last graph). Also for the network of
// an app (w/o filters). "New dashboard..." opens
// a right panel (name, description): the dashboard is created w/ the graph.
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { i18n_actions, i18n_graph as i18n } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import { lcRead } from "utils/localStorage";
import url from "utils/url";
import { useMany } from "dao/queries";
import { getMany, insertOne } from "dao/dao";
import Drawer from "components/ui/Drawer/Drawer";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
import { networkGraph } from "./dashboardLayout";
import type { Field, Model, RecordData } from "types/model";
import type { ManyQueryOptions } from "types/api";

const dashboardEntity = "dashboard";
const graphEntity = "dashboard_graph";
// - ids of the chart types (table "evol_chart_type")
export const chartTypeIds: Record<string, number> = {
  bars: 1,
  pie: 2,
  table: 3,
};

export interface AddToDashboardProps {
  model?: Model | null;
  field?: Field | null;
  /** Title of the graph */
  title: string;
  /** Filters and search of the graph */
  query?: ManyQueryOptions;
  /** Network of this app instead of a graph of a field ("": the objects
   *  w/o an app), w/o filters */
  network?: string;
}

// - adds a graph (a field of an object, or the network of an app) as the
// - last one of a dashboard. Type: the one picked in its toggle (as it is
// - shown), else the one of the field.
export const addGraphTo = async (
  dashboardId: string | number,
  {
    model,
    field,
    title,
    query = {},
    network,
  }: Omit<AddToDashboardProps, "query"> & { query?: ManyQueryOptions },
): Promise<void> => {
  // - last graph of the dashboard
  const graphs = await getMany(graphEntity, {
    dashboard: "in." + dashboardId,
    pageSize: 1,
  });
  const position = (graphs.fullCount || 0) + 1;
  if (network !== undefined) {
    // - network of the app: no type nor filters
    await insertOne(graphEntity, {
      title,
      dashboard: dashboardId,
      entity: networkGraph,
      field: network || "-",
      width: 1,
      position,
      filters: null,
    });
    return;
  }
  if (!model || !field) return;
  const type =
    lcRead(`${model.id}-charts-${field.id}`) || field.chartType || "bars";
  await insertOne(graphEntity, {
    title,
    dashboard: dashboardId,
    entity: model.id,
    field: field.id,
    chartType: chartTypeIds[type] || 1,
    width: 1,
    position,
    filters: url.querySearch(query) || null,
  });
};

// - right panel of "New dashboard...": creates the dashboard, then adds the
// - graph to it
const NewDashboard = ({
  position,
  addGraph,
  onDone,
  onClose,
}: {
  position: number;
  addGraph: (dashboardId: string | number) => Promise<void>;
  onDone: () => void;
  onClose: () => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async (evt: FormEvent) => {
    evt.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const d = await insertOne(dashboardEntity, {
        name: name.trim(),
        description: description.trim() || null,
        position,
      });
      await addGraph(d.id as string | number);
      toast.success(i18n.added.replace("{0}", name.trim()));
      onDone();
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <Drawer isOpen onClose={onClose} title={i18n.newDashboardTitle} width={420}>
      <form className="evo-add-selection" onSubmit={onSave}>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-dashboard-name">{i18n.name}</label>
          <input
            id="evo-dashboard-name"
            type="text"
            className="form-control"
            value={name}
            maxLength={200}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-field">
          <label htmlFor="evo-dashboard-desc">{i18n.description}</label>
          <textarea
            id="evo-dashboard-desc"
            className="form-control"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="evo-add-selection-buttons">
          <button type="button" className="btn btn-default" onClick={onClose}>
            {i18n_actions.cancel}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!name.trim() || saving}
          >
            {i18n_actions.save}
          </button>
        </div>
      </form>
    </Drawer>
  );
};

const AddToDashboard = ({
  model,
  field,
  title,
  query = {},
  network,
}: AddToDashboardProps) => {
  const canAdd = useCan("editor");
  const queryClient = useQueryClient();
  // - the models of the dashboards may not be there (not set up)
  const ok = canAdd && !!getModel(dashboardEntity) && !!getModel(graphEntity);
  const { data } = useMany(ok ? dashboardEntity : "", {
    order: "position.asc",
    pageSize: 100,
  });
  // - side panel of "New dashboard..."
  const [newOpen, setNewOpen] = useState(false);
  if (!ok) return null;

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["evol"] });

  // - adds the graph (as it is shown) as the last one of the dashboard
  const addGraph = (dashboardId: string | number) =>
    addGraphTo(dashboardId, { model, field, title, query, network });

  const add = async (dashboard: RecordData) => {
    try {
      await addGraph(dashboard.id as string | number);
      refresh();
      toast.success(i18n.added.replace("{0}", String(dashboard.name ?? "")));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const dashboards: ActionMenuItem[] = [
    ...(data?.rows || []).map((d) => ({
      id: "d" + d.id,
      label: String(d.name ?? d.id),
      onClick: () => add(d),
    })),
    {
      id: "new",
      label: i18n.newDashboard,
      separator: !!data?.rows?.length,
      onClick: () => setNewOpen(true),
    },
  ];
  const items: ActionMenuItem[] = [
    { id: "add", label: i18n.addToDashboard, items: dashboards },
  ];

  return (
    <div className="evo-graph-add">
      <ActionMenu label={i18n_actions.moreActions} items={items} />
      {newOpen && (
        <NewDashboard
          position={(data?.rows?.length || 0) + 1}
          addGraph={addGraph}
          onDone={refresh}
          onClose={() => setNewOpen(false)}
        />
      )}
    </div>
  );
};

export default AddToDashboard;
