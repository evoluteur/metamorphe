// - Wrapper for @nivo ResponsiveBar

import { useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import classnames from "classnames";
import type { ChartCommonProps } from "./chartProps";
import ChartLegend from "./ChartLegend";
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

const Bars = ({
  data = [],
  showLegend = true,
  onClickDatum,
}: ChartCommonProps) => {
  const { cleanData, keys, intAxis } = useMemo(() => {
    const cleanData: Record<string, string | number> = {};
    data?.forEach((row) => {
      cleanData[row.label] = row.value;
    });
    cleanData["_"] = "";
    return {
      cleanData,
      // - "_": the group (only one), not a bar
      keys: Object.keys(cleanData).filter((k) => k !== "_"),
      // - integers only (ex: counts): no ticks at 0.5, 1.5...
      intAxis: integerAxis((data || []).map((d) => Number(d.value) || 0)),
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
          style={{ minWidth: 80 + keys.length * 24 }}
        >
          <ResponsiveBar
            data={[cleanData]}
            keys={keys}
            indexBy="_"
            margin={{ top: 50, right: 20, bottom: 50, left: 60 }}
            colors={palette}
            axisBottom={null}
            groupMode="grouped"
            {...(intAxis && {
              valueScale: { type: "linear", min: 0, max: intAxis.max },
              gridYValues: intAxis.tickValues,
            })}
            axisLeft={{
              ...(intAxis && { tickValues: intAxis.tickValues }),
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: "",
              legendPosition: "middle",
              legendOffset: -40,
            }}
            borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
            innerPadding={5}
            labelSkipWidth={12}
            labelSkipHeight={12}
            labelTextColor={innerLabelColor}
            theme={theme}
            tooltip={({ id, value, color }) => (
              <div className="evo-chart-tooltip">
                <span className="chip" style={{ background: color }} />
                {id}: <strong>{value}</strong>
              </div>
            )}
            onClick={(bar) => {
              const d = data?.find((x) => x.label === String(bar.id));
              if (d) onClickDatum?.(d);
            }}
            animate={false}
            role="application"
            ariaLabel="Bar chart"
          />
        </div>
      </div>
      {showLegend && <ChartLegend keys={keys} />}
    </div>
  );
};

export default Bars;
