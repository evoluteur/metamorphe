// Evolutility-UI-React :: utils/googleSheet.ts

// Link of a Google Sheet -> url of its content as CSV (Google Visualization
// API, which can be read from the browser). The sheet must be shared as
// "Anyone with the link can view".

export interface SheetRef {
  /** Id of the spreadsheet */
  id: string;
  /** Id of the tab (gid), if in the link */
  gid?: string;
}

/** Spreadsheet and tab of a Google Sheets link (null: not a sheet link) */
export const parseSheetUrl = (url: string): SheetRef | null => {
  const m = url.trim().match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
  if (!m) return null;
  const gid = url.match(/[#&?]gid=(\d+)/)?.[1];
  return gid ? { id: m[1], gid } : { id: m[1] };
};

/** Url of the tab as CSV (first line: the column names) */
export const sheetCsvUrl = ({ id, gid }: SheetRef): string =>
  `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&headers=1` +
  (gid ? `&gid=${encodeURIComponent(gid)}` : "");
