// - Tableau 10: softer than category10, readable w/ white labels, light and dark
export const colors = { scheme: "tableau10" } as const;
// - the same colors as a list (bars and their HTML legend use it, so the
// - colors of the legend match the ones of the bars)
export const palette = [
  "#4e79a7",
  "#f28e2c",
  "#e15759",
  "#76b7b2",
  "#59a14f",
  "#edc949",
  "#af7aa1",
  "#ff9da7",
  "#9c755f",
  "#bab0ab",
];

// CSS variable so chart labels follow the light/dark theme
export const labelColor = "var(--evo-chart-label)";
export const innerLabelColor = "white";
// - grid lines (subtle in dark mode)
export const gridColor = "var(--evo-chart-grid)";

// - tooltip follows the light/dark theme
export const tooltipTheme = {
  container: {
    background: "var(--evo-bg)",
    color: "var(--evo-text)",
    border: "1px solid var(--evo-border)",
  },
};

// - value axis w/ integers only (ex: counts): ticks at integers (no 0.5,
// - 1.5...), at a "nice" step (1, 2, 5, 10, 20...), ~8 ticks at most.
// - Returns null if a value is not an integer (default ticks then).
export const integerAxis = (
  values: number[],
  maxTicks = 8,
): { tickValues: number[]; max: number } | null => {
  if (!values.every((v) => Number.isInteger(v))) return null;
  const top = Math.max(1, ...values);
  const raw = top / maxTicks;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(1, raw))));
  const step =
    raw <= 1
      ? 1
      : ([1, 2, 5, 10].map((m) => m * pow).find((x) => x >= raw) ?? 10 * pow);
  const max = Math.ceil(top / step) * step;
  const tickValues: number[] = [];
  for (let v = 0; v <= max; v += step) tickValues.push(v);
  return { tickValues, max };
};

const chartOptions = {
  colors,
};

export default chartOptions;
