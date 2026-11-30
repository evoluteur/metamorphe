// - charts split by a second field ("_by"): the data (one datum for each
// - value and value of the second field) by value
import type { ChartDatum } from "types/model";

export interface ByGroup {
  label: string;
  /** Data of the value, one for each value of the second field */
  cells: ChartDatum[];
  total: number;
}

export const byGroups = (
  data: ChartDatum[],
): { mains: ByGroup[]; bys: string[] } => {
  const mains: ByGroup[] = [];
  const bys: string[] = [];
  data.forEach((d) => {
    let g = mains.find((x) => x.label === d.label);
    if (!g) {
      g = { label: d.label, cells: [], total: 0 };
      mains.push(g);
    }
    g.cells.push(d);
    g.total += d.value;
    const by = d.byLabel || "";
    if (!bys.includes(by)) bys.push(by);
  });
  bys.sort((a, b) => a.localeCompare(b));
  return { mains, bys };
};
