/*
  Evolutility-UI-React :: utils/width.ts

  Width of the fields and panels (groups) of a model: columns of a grid of
  12, from 1 to 12 (default: 12, the whole width).

  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

export const gridCols = 12;

// - number of columns, between 1 and gridCols
export const snapCols = (c: number): number =>
  Math.min(gridCols, Math.max(1, Math.round(c)));

// - width of a field or panel, in columns (1 to 12). Older models had
//   widths in % (1 to 100): more than 12 is a % (converted).
export const toCols = (w: unknown): number => {
  const n = Number(w);
  if (
    w === null ||
    w === undefined ||
    w === "" ||
    !Number.isFinite(n) ||
    n <= 0
  ) {
    return gridCols;
  }
  return snapCols(n > gridCols ? (n / 100) * gridCols : n);
};

// - CSS width of a field or panel (% of its parent)
export const colsPercent = (w: unknown): string =>
  `${Math.round((toCols(w) / gridCols) * 100 * 1000) / 1000}%`;
