// - Wrapper for @nivo ResponsiveBar: stacked bars of a chart split by a
// - second field ("_by"): a bar for each value, a segment for each value of
// - the second field

import { useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import classnames from "classnames";
import type { ChartCommonProps } from "./chartProps";
import { byGroups } from "./chartBy";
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

const BarsBy = ({
  data = [],
  showLegend = true,
  onClickDatum,
}: ChartCommonProps) => {
  const { rows, keys, intAxis } = useMemo(() => {
    const { mains, bys } = byGroups(data || []);
    // - stacked: the axis goes to the highest total of a bar
    const totals = mains.map((m) =>
      m.cells.reduce((sum, d) => sum + (Number(d.value) || 0), 0),
    );
    const allInts = (data || []).every((d) =>
      Number.isInteger(Number(d.value) || 0),
    );
    return {
      // - integers only (ex: counts): no ticks at 0.5, 1.5...
      intAxis: allInts ? integerAxis(totals) : null,
      rows: mains.map((m) => {
        const row: Record<string, string | number> = { _label: m.label };
        m.cells.forEach((d) => {
          row[d.byLabel || ""] = d.value;
        });
        return row;
      }),
      keys: bys,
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
        data={rows}
        keys={keys}
        indexBy="_label"
        margin={{ top: 50, right: 130, bottom: 70, left: 60 }}
        colors={colors}
        groupMode="stacked"
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: rows.length > 6 ? -35 : 0,
        }}
        {...(intAxis && {
          valueScale: { type: "linear", min: 0, max: intAxis.max },
          gridYValues: intAxis.tickValues,
        })}
        axisLeft={{
          ...(intAxis && { tickValues: intAxis.tickValues }),
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
        }}
        borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
        padding={0.25}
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
        tooltip={({ id, indexValue, value, color }) => (
          <div className="evo-chart-tooltip">
            <span className="chip" style={{ background: color }} />
            {indexValue} · {id}: <strong>{value}</strong>
          </div>
        )}
        onClick={(bar) => {
          const d = data?.find(
            (x) =>
              x.label === String(bar.indexValue) &&
              (x.byLabel || "") === String(bar.id),
          );
          if (d) onClickDatum?.(d);
        }}
        animate={false}
        role="application"
        ariaLabel="Bar chart"
      />
    </div>
  );
};

export default BarsBy;
