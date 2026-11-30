// - Wrapper for @nivo ResponsiveBar

import { useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import classnames from "classnames";
import type { ChartCommonProps } from "./chartProps";
import {
  colors,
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
      keys: Object.keys(cleanData),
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
      <ResponsiveBar
        data={[cleanData]}
        keys={keys}
        indexBy="_"
        margin={{ top: 50, right: 130, bottom: 50, left: 60 }}
        colors={colors}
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
        legends={
          showLegend
            ? [
                {
                  dataFrom: "keys",
                  anchor: "bottom-right",
                  direction: "column",
                  justify: false,
                  translateX: 120,
                  translateY: 0,
                  itemsSpacing: 2,
                  itemWidth: 100,
                  itemHeight: 20,
                  itemDirection: "left-to-right",
                  itemOpacity: 0.85,
                  symbolSize: 20,
                  itemTextColor: labelColor,
                },
              ]
            : []
        }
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
      <div className="label-patch"></div>
    </div>
  );
};

export default Bars;
