// Evolutility-UI-React :: pages/Dashboards/AddToDashboard.tsx
// Button "Add to Dashboard" of the page "Graph" (editors): a menu of the
// dashboards; a click adds the graph (object, field, type, filters) to one,
// as a record of "dashboard_graph" (its last graph).
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { i18n_graph as i18n } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import { lcRead } from "utils/localStorage";
import url from "utils/url";
import { evoPath } from "utils/format";
import { useMany } from "dao/queries";
import { getMany, insertOne } from "dao/dao";
import ActionMenu, {
  type ActionMenuItem,
} from "components/ui/ActionMenu/ActionMenu";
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
  model: Model;
  field: Field;
  /** Title of the graph */
  title: string;
  /** Filters and search of the graph */
  query: ManyQueryOptions;
}

const AddToDashboard = ({
  model,
  field,
  title,
  query,
}: AddToDashboardProps) => {
  const canAdd = useCan("editor");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // - the models of the dashboards may not be there (not set up)
  const ok = canAdd && !!getModel(dashboardEntity) && !!getModel(graphEntity);
  const { data } = useMany(ok ? dashboardEntity : "", {
    order: "position.asc",
    pageSize: 100,
  });
  if (!ok) return null;

  const add = async (dashboard: RecordData) => {
    try {
      // - the type picked in the toggle of the graph (as it is shown)
      const type =
        lcRead(`${model.id}-charts-${field.id}`) || field.chartType || "bars";
      // - last graph of the dashboard
      const graphs = await getMany(graphEntity, {
        dashboard: "in." + dashboard.id,
        pageSize: 1,
      });
      await insertOne(graphEntity, {
        title,
        dashboard: dashboard.id,
        entity: model.id,
        field: field.id,
        chartType: chartTypeIds[type] || 1,
        width: 1,
        position: (graphs.fullCount || 0) + 1,
        filters: url.querySearch(query) || null,
      });
      queryClient.invalidateQueries({ queryKey: ["evol"] });
      toast.success(i18n.added.replace("{0}", String(dashboard.name ?? "")));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const items: ActionMenuItem[] = [
    ...(data?.rows || []).map((d) => ({
      id: "d" + d.id,
      label: String(d.name ?? d.id),
      group: "dashboards",
      onClick: () => add(d),
    })),
    {
      id: "new",
      label: i18n.newDashboard,
      onClick: () => navigate(`/${evoPath}/${dashboardEntity}/edit/0`),
    },
  ];

  return (
    <div className="evo-graph-add">
      <ActionMenu
        label={i18n.addToDashboard}
        buttonText={i18n.addToDashboard}
        items={items}
      />
    </div>
  );
};

export default AddToDashboard;
