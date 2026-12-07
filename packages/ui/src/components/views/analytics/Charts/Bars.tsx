// - Wrapper for @nivo ResponsiveBar: a bar for each value, its label on the
// - axis (at an angle), no legend

import { useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import classnames from "classnames";
import type { ChartCommonProps } from "./chartProps";
import {
  palette,
  labelColor,
  innerLabelColor,
  gridColor,
  tooltipTheme,
  integerAxis,
} from "./chartOptions";

const theme = {
  axis: {
    ticks: { text: { fill: labelColor } },
  },
  grid: {
    line: { stroke: gridColor },
  },
  tooltip: tooltipTheme,
};

// - labels of the axis: long ones cut ("..."), the full one in the tooltip
const maxLabel = 16;
const shortLabel = (v: string | number) => {
  const s = String(v);
  return s.length > maxLabel ? s.slice(0, maxLabel - 1) + "…" : s;
};

const Bars = ({ data = [], onClickDatum }: ChartCommonProps) => {
  const { rows, intAxis, angled, bottom } = useMemo(() => {
    const rows = (data || []).map((d) => ({
      label: String(d.label),
      value: Number(d.value) || 0,
    }));
    const longest = Math.min(
      maxLabel,
      Math.max(0, ...rows.map((r) => r.label.length)),
    );
    // - labels at an angle, unless few and short (they fit straight)
    const angled = rows.length > 4 || longest > 8;
    return {
      rows,
      angled,
      // - room under the axis for the labels (angled: by their length)
      bottom: angled ? 20 + longest * 5.5 : 40,
      // - integers only (ex: counts): no ticks at 0.5, 1.5...
      intAxis: integerAxis(rows.map((r) => r.value)),
    };
  }, [data]);

  return (
    <div
      className={classnames("i-chart chart-bars", {
        "chart-clickable": !!onClickDatum,
      })}
      role="contentinfo"
    >
      {/* - many bars: the chart is wider and scrolls */}
      <div className="chart-plot">
        <div
          className="chart-plot-inner"
          style={{ minWidth: 80 + rows.length * 32 }}
        >
          <ResponsiveBar
            data={rows}
            keys={["value"]}
            indexBy="label"
            margin={{ top: 30, right: 20, bottom, left: 60 }}
            colors={({ index }) => palette[index % palette.length]}
            padding={0.2}
            {...(intAxis && {
              valueScale: { type: "linear", min: 0, max: intAxis.max },
              gridYValues: intAxis.tickValues,
            })}
            axisBottom={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: angled ? -40 : 0,
              format: shortLabel,
            }}
            axisLeft={{
              ...(intAxis && { tickValues: intAxis.tickValues }),
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
            }}
            borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
            labelSkipWidth={12}
            labelSkipHeight={12}
            labelTextColor={innerLabelColor}
            theme={theme}
            tooltip={({ indexValue, value, color }) => (
              <div className="evo-chart-tooltip">
                <span className="chip" style={{ background: color }} />
                {indexValue}: <strong>{value}</strong>
              </div>
            )}
            onClick={(bar) => {
              const d = data?.find((x) => x.label === String(bar.indexValue));
              if (d) onClickDatum?.(d);
            }}
            animate={false}
            role="application"
            ariaLabel="Bar chart"
          />
        </div>
      </div>
    </div>
  );
};

export default Bars;
