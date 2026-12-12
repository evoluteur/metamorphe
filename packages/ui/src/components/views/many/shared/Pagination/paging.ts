// Evolutility-UI-React :: /views/many/shared/Pagination/paging.ts

// Pages of the views of many records (List, Cards, custom views): page of a
// click on the pagination, query w/ the page, range of the page.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { i18n_msg } from "i18n/i18n";
import type { ManyQueryOptions } from "types/api";

// - first and last records of a page (from 1)
export const getRange = (
  pageIdx: number,
  pageSize: number,
  totalSize: number,
) => {
  const start = pageIdx * pageSize + 1;
  const end = pageIdx < 1 ? pageSize : start + pageSize - 1;
  return { start, end: Math.min(end, totalSize) };
};

// - page of a click on the pagination ("<", ">" or a page number), from 0
export const clickedPage = (
  label: string | null | undefined,
  query: ManyQueryOptions,
): number => {
  const current = parseInt(String(query.page), 10) || 0;
  if (label === "<") return current - 1;
  if (label === ">") return current + 1;
  return parseInt(String(label), 10) - 1;
};

// - query w/ the page (the first page: none)
export const queryWithPage = (
  query: ManyQueryOptions,
  pageIdx: number,
): ManyQueryOptions => {
  const q: ManyQueryOptions = { ...query };
  if (pageIdx) {
    q.page = pageIdx;
  } else {
    delete q.page;
  }
  return q;
};

// - "351 to 400 of 500 contacts"
export const pageRangeText = (
  pageIdx: number,
  pageSize: number,
  total: number,
  namePlural = "",
) => {
  const { start, end } = getRange(pageIdx, pageSize, total);
  return i18n_msg.range
    .replace("{0}", String(start))
    .replace("{1}", String(end))
    .replace("{2}", String(total))
    .replace("{3}", namePlural);
};
