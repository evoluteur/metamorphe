// - Table of a chart split by a second field ("_by"): a row for each value,
// - a column for each value of the second field, and the totals

import { Link } from "react-router-dom";
import { i18n_charts } from "i18n/i18n";
import { byGroups } from "./chartBy";
import type { ChartDatum } from "types/model";

import "./ChartTable.scss";

export interface ChartTableByProps {
  /** Field of the chart and second field */
  field: { label: string };
  byField: { label: string };
  data?: ChartDatum[] | null;
  /** Url of the list of the records of a datum (drill-through) */
  linkOf?: (d: ChartDatum) => string | null;
}

const ChartTableBy = ({ field, byField, data, linkOf }: ChartTableByProps) => {
  const { mains, bys } = byGroups(data || []);
  const cell = (d: ChartDatum | undefined) => {
    if (!d) return "";
    const link = linkOf?.(d);
    return link ? <Link to={link}>{d.value}</Link> : d.value;
  };
  const totalOf = (by: string) =>
    mains.reduce(
      (t, m) => t + (m.cells.find((c) => (c.byLabel || "") === by)?.value || 0),
      0,
    );
  return (
    <div className="chartTable">
      <table className="table table-hover">
        <thead>
          <tr>
            <th>
              {field.label} / {byField.label}
            </th>
            {bys.map((by) => (
              <th key={by} className="align-right">
                {by}
              </th>
            ))}
            <th className="align-right">{i18n_charts.total}</th>
          </tr>
        </thead>
        <tbody>
          {mains.map((m) => (
            <tr key={m.label}>
              <td>{m.label}</td>
              {bys.map((by) => (
                <td key={by} className="align-right">
                  {cell(m.cells.find((c) => (c.byLabel || "") === by))}
                </td>
              ))}
              <td className="align-right">{m.total}</td>
            </tr>
          ))}
          <tr className="footer">
            <td>{i18n_charts.total}</td>
            {bys.map((by) => (
              <td key={by} className="align-right">
                {totalOf(by)}
              </td>
            ))}
            <td className="align-right">
              {mains.reduce((t, m) => t + m.total, 0)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ChartTableBy;
