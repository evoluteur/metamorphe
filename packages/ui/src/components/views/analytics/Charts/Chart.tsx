// Evolutility-UI-React :: /views/Charts/Chart.tsx

// Parent Component for charts w/ a split button for Bars, Pie, or table

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

// #region ---------------- Imports ----------------
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import classnames from "classnames";
import { chartLink } from "utils/chartLink";
import { chartOtherId } from "dao/mapping";
import ChartDrill from "./ChartDrill";
import BarsBy from "./BarsBy";
import ChartTableBy from "./ChartTableBy";
import { getModel } from "utils/moMa";
import Icon from "components/ui/Icon/Icon";
import { i18n_charts, i18n_actions, i18n_errors } from "i18n/i18n";
import Alert from "components/ui/Alert/Alert";
import { useChart } from "dao/queries";
import { lcWrite } from "utils/localStorage";
import Spinner from "components/ui/Spinner/Spinner";
import ChartTable from "./ChartTable";
import type { ChartSize, ChartType } from "./chartProps";
import Bars from "./Bars";
import Pie from "./Pie";
// #endregion
import type { ManyQueryOptions } from "types/api";
import type { Field, ChartDatum } from "types/model";

import "./Charts.scss";

//#region   ----- Helpers ----------------
const sortByLabel = (a: ChartDatum, b: ChartDatum) =>
  (a.label || "").localeCompare(b.label || "");
const sortByCount = (a: ChartDatum, b: ChartDatum) => a.value - b.value;

// - type of chart: a split button, the icon of the current type (a click
// - switches to the next one) and a caret w/ the menu of the types
const chartTypesList: ChartType[] = ["pie", "bars", "table"];
const chartIcon = (t: ChartType) => (t === "table" ? "list" : t);

interface ChartTypeButtonProps {
  curChartType: ChartType;
  onClick: (t: ChartType) => void;
}
const ChartTypeButton = ({ curChartType, onClick }: ChartTypeButtonProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const next =
    chartTypesList[
      (chartTypesList.indexOf(curChartType) + 1) % chartTypesList.length
    ];
  return (
    <div className="chart-actions-right chart-type-split" ref={ref}>
      <button
        type="button"
        className="chart-type-main"
        aria-label={i18n_charts[curChartType]}
        title={i18n_charts.switchTo.replace("{0}", i18n_charts[next])}
        onClick={() => onClick(next)}
      >
        <Icon name={chartIcon(curChartType)} theme="none" />
      </button>
      <button
        type="button"
        className="chart-type-caret"
        aria-label={i18n_charts.chartType}
        title={i18n_charts.chartType}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="chevron-down" theme="none" />
      </button>
      {open && (
        <div className="chart-type-menu" role="menu">
          {chartTypesList.map((t) => (
            <button
              key={t}
              type="button"
              role="menuitemradio"
              aria-checked={t === curChartType}
              className={t === curChartType ? "active" : undefined}
              onClick={() => {
                setOpen(false);
                if (t !== curChartType) onClick(t);
              }}
            >
              <Icon name={chartIcon(t)} theme="none" />
              {i18n_charts[t]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
//#endregion

export interface ChartProps {
  entity: string;
  /** Field to aggregate data by */
  field: Field;
  /** Chart title (or an element, ex: an input to edit it) */
  title: ReactNode;
  /** Filters and search (from the URL) */
  query?: ManyQueryOptions;
  size?: ChartSize;
  chartType?: ChartType;
  /** Callback function to expend the chart */
  setExpanded?: ((fid: string, expanded: boolean) => void) | null;
  /** Show Chart in full screen */
  isExpanded?: boolean;
  hidden?: boolean | null;
  className?: string;
}

const Chart = ({
  entity,
  field,
  title,
  query,
  size = "small",
  chartType = "bars",
  setExpanded = null,
  isExpanded = false,
  hidden = false,
  className = "panel",
}: ChartProps) => {
  const [curChartType, setCurChartType] = useState<ChartType>(chartType);
  // - data sorted client-side (kept w/ the query data it was sorted from,
  //   so that it is dropped as soon as the chart data changes)
  const [sorted, setSorted] = useState<{
    source: ChartDatum[] | undefined;
    sortId: string;
    data: ChartDatum[];
  } | null>(null);

  const {
    data: chartData,
    isLoading,
    error,
  } = useChart(entity, field?.id, query);
  const isSorted = !!sorted && sorted.source === chartData;
  const data = isSorted ? sorted.data : chartData || [];
  const curSortId = isSorted ? sorted.sortId : "";

  const clickView = (chartsType: ChartType) => {
    lcWrite(entity + "-charts-" + field.id, chartsType);
    setCurChartType(chartsType);
  };

  const clickResize = () => {
    setExpanded?.(field.id, !isExpanded);
  };

  const sortTable = (evt: MouseEvent<HTMLElement>) => {
    // - client-side sort (we have all the data no need to re-query)
    const sortId = evt.currentTarget.id || "count";
    if (data?.length > 1) {
      let data2 = structuredClone(data);
      if (curSortId === sortId) {
        data2 = data2.reverse();
      } else {
        const sortFn = sortId === "label" ? sortByLabel : sortByCount;
        data2 = data2.sort(sortFn);
      }
      setSorted({ source: chartData, sortId, data: data2 });
    }
  };

  // - drill-through: a click on a value (bar, slice) shows its records in a
  // - panel at the bottom of the page (w/ the filters of the chart), rows of
  // - the table link to the List of its records
  const [drill, setDrill] = useState<ChartDatum | null>(null);
  const closeDrill = useCallback(() => setDrill(null), []);
  // - second field ("_by"): the counts split by its values
  const byId = query?._by ? String(query._by) : "";
  const byField = byId ? getModel(entity)?.fieldsH?.[byId] || null : null;
  const linkOf = (d: ChartDatum) => chartLink(entity, field, query, d, byField);
  const onClickDatum = (d: ChartDatum) => {
    if (String(d.id) !== chartOtherId) setDrill(d);
  };

  const params = {
    data,
    entity,
    sortTable,
    className,
    onClickDatum,
  };

  let body;
  if (error) {
    // - error
    body = (
      <Alert
        type="danger"
        title={i18n_errors.serverError}
        message={error.message}
      />
    );
  } else if (isLoading) {
    body = <Spinner />;
  } else if (!data || data.length === 0) {
    // - no data
    body = (
      <Alert
        type="info"
        title={i18n_charts.noData}
        message={i18n_charts.emptyData}
      />
    );
  } else if (byField && curChartType === "table") {
    // - split by a second field: table w/ a column for each of its values
    body = (
      <ChartTableBy
        field={field}
        byField={byField}
        data={data}
        linkOf={linkOf}
      />
    );
  } else if (byField) {
    // - split by a second field: stacked bars (no pie)
    body = <BarsBy {...params} showLegend={size !== "tiny"} />;
  } else if (curChartType === "pie") {
    // - Pie charts
    body = <Pie {...params} showLegend={size === "large"} />;
  } else if (curChartType === "table") {
    // - Table view
    body = <ChartTable {...params} field={field} linkOf={linkOf} />;
  } else {
    // - Bars charts
    body = <Bars {...params} />;
  }

  const actionsIcons = (
    <>
      {typeof setExpanded === "function" && (
        <div className="chart-actions-left">
          <Icon
            onClick={clickResize}
            name={isExpanded ? "collapse" : "expand"}
            size="small"
            tooltip={isExpanded ? i18n_actions.collapse : i18n_actions.expand}
          />
        </div>
      )}
      <ChartTypeButton curChartType={curChartType} onClick={clickView} />
    </>
  );

  return (
    <div
      className={classnames("chart-card panel size-" + size, {
        "hidden-chart": hidden,
      })}
    >
      <div className="chart-content">
        <h2 className="panel-title">{title}</h2>
        {body}
      </div>
      {actionsIcons}
      {drill && (
        <ChartDrill
          entity={entity}
          field={field}
          query={query}
          datum={drill}
          byField={byField}
          onClose={closeDrill}
        />
      )}
    </div>
  );
};

export default Chart;
