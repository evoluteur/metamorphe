// Evolutility-UI-React :: /views/Charts/ChartDrill.tsx
// Drill-through of a chart: a floating panel at the bottom of the page w/
// the records of the value clicked (bar or slice), w/ the filters and search
// of the chart. Its header links to the List w/ the same filters.
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { i18n_actions, i18n_charts } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { evoPath } from "utils/format";
import { chartLink, chartQuery } from "utils/chartLink";
import { useMany } from "dao/queries";
import Spinner from "components/ui/Spinner/Spinner";
import Alert from "components/ui/Alert/Alert";
import TableBody from "components/views/many/shared/TableBody/TableBody";
import type { ChartDatum, Field } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./ChartDrill.scss";

// - records shown (the List has them all)
const drillPageSize = 20;

export interface ChartDrillProps {
  entity: string;
  /** Field of the chart */
  field: Field;
  /** Filters and search of the chart */
  query?: ManyQueryOptions;
  /** Value clicked */
  datum: ChartDatum;
  /** Second field of the chart ("_by"), if any */
  byField?: Field | null;
  onClose: () => void;
}

const ChartDrill = ({
  entity,
  field,
  query,
  datum,
  byField,
  onClose,
}: ChartDrillProps) => {
  const model = getModel(entity);
  const q = chartQuery(field, query, datum, byField);
  const link = chartLink(entity, field, query, datum, byField);
  const { data, isLoading, error } = useMany(q ? entity : "", {
    ...q,
    pageSize: drillPageSize,
  });
  const fields = useMemo(
    () => model?.fields.filter((f) => f.inMany) || [],
    [model],
  );

  // - Escape closes it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const title =
    `${field.labelCharts || field.label}: ${datum.label}` +
    (byField && datum.byLabel !== undefined
      ? ` · ${byField.labelCharts || byField.label}: ${datum.byLabel}`
      : "");
  const rows = data?.rows || [];
  let body;
  if (error) {
    body = <Alert type="danger" message={error.message} />;
  } else if (isLoading) {
    body = <Spinner />;
  } else if (rows.length) {
    body = (
      <table className="table table-hover">
        <thead>
          <tr>
            {fields.map((f) => (
              <th key={f.id}>{f.labelShort || f.label}</th>
            ))}
          </tr>
        </thead>
        <TableBody
          fields={fields}
          data={rows}
          iconPath={model?.icon}
          link={`/${evoPath}/${entity}/${model?.defaultViewOne || "browse"}/`}
        />
      </table>
    );
  } else {
    body = <Alert type="info" message={i18n_charts.emptyData} />;
  }

  return (
    <div className="evo-chart-drill" role="dialog" aria-label={title}>
      <div className="evo-chart-drill-header">
        <h3>
          {title} <span className="evo-chart-drill-count">{datum.value}</span>
        </h3>
        {link && (
          <Link to={link} className="evo-chart-drill-link">
            {i18n_charts.drillList.replace(
              "{0}",
              String(datum.value) +
                " " +
                (datum.value === 1 ? model?.name : model?.namePlural),
            )}
          </Link>
        )}
        <button
          type="button"
          className="evo-chart-drill-close"
          aria-label={i18n_actions.close}
          title={i18n_actions.close}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="evo-chart-drill-body">
        {body}
        {data && data.fullCount > rows.length && (
          <p className="evo-chart-drill-more">
            {i18n_charts.drillMore
              .replace("{0}", String(rows.length))
              .replace("{1}", String(data.fullCount))}
          </p>
        )}
      </div>
    </div>
  );
};

export default ChartDrill;
