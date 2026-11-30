// Month grid of the Calendar view: the weeks shown (Sunday to Saturday),
// and the records by day.
import dayjs from "dayjs";
import type { RecordData } from "types/model";

/** Month in the url ("2026-11"), else the current month */
export const monthOf = (param: unknown): string => {
  const s = String(param || "");
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(s) ? s : dayjs().format("YYYY-MM");
};

/** Month before or after ("2026-11", 1 -> "2026-12") */
export const addMonths = (month: string, n: number): string =>
  dayjs(month + "-01")
    .add(n, "month")
    .format("YYYY-MM");

export interface MonthGrid {
  /** First day shown (a Sunday, in the month before or the month) */
  start: string;
  /** Day after the last day shown (for "bw": excluded) */
  end: string;
  /** Days shown, by week (7 days each), as "YYYY-MM-DD" */
  weeks: string[][];
}

/** Weeks of a month: from the Sunday before its 1st to the Saturday after
 *  its last day (4 to 6 weeks) */
export const monthGrid = (month: string): MonthGrid => {
  const first = dayjs(month + "-01");
  const start = first.subtract(first.day(), "day");
  const last = first.endOf("month");
  const end = last.add(7 - last.day(), "day");
  const weeks: string[][] = [];
  for (let d = start; d.isBefore(end, "day"); d = d.add(7, "day")) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => d.add(i, "day").format("YYYY-MM-DD")),
    );
  }
  return {
    start: start.format("YYYY-MM-DD"),
    end: end.format("YYYY-MM-DD"),
    weeks,
  };
};

/** Records by day ("YYYY-MM-DD") of a date field */
export const recordsByDay = (
  rows: RecordData[],
  fieldId: string,
): Record<string, RecordData[]> => {
  const by: Record<string, RecordData[]> = {};
  rows.forEach((r) => {
    const v = r[fieldId];
    if (!v) return;
    const d = dayjs(v as string);
    if (!d.isValid()) return;
    (by[d.format("YYYY-MM-DD")] ||= []).push(r);
  });
  return by;
};
