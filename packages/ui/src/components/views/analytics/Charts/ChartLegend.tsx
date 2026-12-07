// - Legend of the bar charts, in HTML: scrolls when there are too many
// - values to fit next to the chart (the legend of nivo is cut off)

import { palette } from "./chartOptions";

export interface ChartLegendProps {
  keys: (string | number)[];
}

const ChartLegend = ({ keys }: ChartLegendProps) => (
  <ul className="chart-legend" aria-label="Legend">
    {keys.map((k, i) => (
      <li key={String(k)} title={String(k)}>
        <span
          className="chip"
          style={{ background: palette[i % palette.length] }}
        />
        <span className="chart-legend-label">{String(k)}</span>
      </li>
    ))}
  </ul>
);

export default ChartLegend;
