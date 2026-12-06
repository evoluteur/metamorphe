// Evolutility-UI-React :: /views/handful/compare/CompareChart.tsx

// Graph below the table of the Compare view: a field picked in a dropdown
// (numbers, and the number of records of each collection, of comments), a
// bar (or a slice) per record compared. A click on a bar opens the record.

// (c) 2026 Olivier Giulieri

import { useMemo, useState } from "react";
import { i18n_charts, i18n_compare as i18n } from "i18n/i18n";
import { fieldIsArray, fieldTypes as ft } from "utils/dico";
import SplitButton from "components/ui/SplitButton/SplitButton";
import Alert from "components/ui/Alert/Alert";
import Bars from "components/views/analytics/Charts/Bars";
import Pie from "components/views/analytics/Charts/Pie";
import type { ChartDatum, Field, RecordData } from "types/model";

import "components/views/analytics/Charts/Charts.scss";

export interface CompareChartOption {
  /** Field id, or the id of a count ("_count_tracks", "_comment_count") */
  id: string;
  label: string;
}

// - number fields (one value): what a graph of the records can show
export const isChartNumber = (f: Field) =>
  (f.type === ft.int || f.type === ft.dec || f.type === ft.money) &&
  !fieldIsArray(f);

const chartTypes = ["bars", "pie"] as const;
type CompareChartType = (typeof chartTypes)[number];

export interface CompareChartProps {
  /** Fields (and counts) the graph can show */
  options: CompareChartOption[];
  /** Records compared, in the order of the table */
  records: RecordData[];
  /** Name of a record (its title) */
  titleOf: (d: RecordData) => string;
  /** Click on a bar or a slice */
  onOpen?: (id: string) => void;
}

const CompareChart = ({
  options,
  records,
  titleOf,
  onOpen,
}: CompareChartProps) => {
  const [picked, setPicked] = useState("");
  const [chartType, setChartType] = useState<CompareChartType>("bars");
  const cur = options.find((o) => o.id === picked) || options[0];

  // - a value per record; titles made unique (the bars are keyed by label)
  const data = useMemo((): ChartDatum[] => {
    if (!cur) return [];
    const seen = new Map<string, number>();
    return records.map((d) => {
      let label = titleOf(d) || `(${d.id})`;
      const n = (seen.get(label) || 0) + 1;
      seen.set(label, n);
      if (n > 1) label += ` (${n})`;
      const v = Number(d[cur.id]);
      return {
        id: String(d.id),
        label,
        value: Number.isFinite(v) ? v : 0,
      };
    });
  }, [cur, records, titleOf]);

  if (!options.length) return null;
  const onClickDatum = onOpen
    ? (d: ChartDatum) => onOpen(String(d.id))
    : undefined;
  const allZero = data.every((d) => !d.value);

  return (
    <section className="evo-compare-chart">
      <div className="evo-compare-chart-bar">
        <label>
          {i18n.graphOf}
          <select
            className="form-control"
            value={cur?.id}
            onChange={(e) => setPicked(e.target.value)}
          >
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="chart-card panel size-large">
        <div className="chart-content">
          <h2 className="panel-title">{cur?.label}</h2>
          {allZero ? (
            <Alert type="info" message={i18n_charts.noData} />
          ) : chartType === "pie" ? (
            <Pie data={data} showLegend onClickDatum={onClickDatum} />
          ) : (
            <Bars data={data} onClickDatum={onClickDatum} />
          )}
        </div>
        <SplitButton
          className="chart-actions-right chart-type-split"
          options={chartTypes.map((t) => ({
            id: t,
            label: i18n_charts[t],
            icon: t,
          }))}
          value={chartType}
          onSelect={(t) => setChartType(t as CompareChartType)}
          label={i18n_charts.chartType}
        />
      </div>
    </section>
  );
};

export default CompareChart;
