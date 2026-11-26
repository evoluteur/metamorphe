// Evolutility-UI-React :: utils/csv.ts

// Reads CSV text (RFC 4180: quoted values w/ commas, line breaks and "" quotes).
// The separator (comma, semicolon, tab or pipe) is detected from the first line.

export interface CsvData {
  /** Header names (first line) */
  headers: string[];
  /** Records (values as text), as many values as headers */
  rows: string[][];
  delimiter: string;
}

const delimiters = [",", ";", "\t", "|"];

// - the delimiter is the candidate that appears the most outside quotes
//   in the first line
export const detectDelimiter = (text: string): string => {
  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  let best = ",";
  let bestCount = 0;
  delimiters.forEach((d) => {
    let inQuotes = false;
    let count = 0;
    for (const c of firstLine) {
      if (c === '"') inQuotes = !inQuotes;
      else if (c === d && !inQuotes) count++;
    }
    if (count > bestCount) {
      best = d;
      bestCount = count;
    }
  });
  return best;
};

export const parseCsv = (input: string, delimiter?: string): CsvData => {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input; // - BOM
  const sep = delimiter || detectDelimiter(text);
  const lines: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;
  const endValue = () => {
    row.push(value);
    value = "";
  };
  const endRow = () => {
    endValue();
    // - empty lines are skipped
    if (row.length > 1 || row[0].trim() !== "") lines.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        value += c;
      }
    } else if (c === '"' && value === "") {
      inQuotes = true;
    } else if (c === sep) {
      endValue();
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else {
      value += c;
    }
  }
  if (value !== "" || row.length > 0) endRow();
  const headers = (lines.shift() || []).map((h) => h.trim());
  const rows = lines.map((r) =>
    headers.map((_, i) => (r[i] === undefined ? "" : r[i].trim())),
  );
  return { headers, rows, delimiter: sep };
};

/** Without the columns w/ no name and no values, and the empty rows (ex:
 *  the unused columns and rows of a Google Sheet or an Excel export) */
export const dropEmptyColumns = (csv: CsvData): CsvData => {
  const filled = (v: string | undefined) => (v ?? "").trim() !== "";
  const rows = csv.rows.filter((r) => r.some(filled));
  const keep = csv.headers
    .map((_, i) => i)
    .filter((i) => filled(csv.headers[i]) || rows.some((r) => filled(r[i])));
  return {
    ...csv,
    headers: keep.map((i) => csv.headers[i]),
    rows: rows.map((r) => keep.map((i) => r[i] ?? "")),
  };
};
