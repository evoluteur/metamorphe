import queryString from "query-string";

export function querySearch(
  query: Record<string, string | number | undefined> | null | undefined,
): string {
  // - make uri params string from query object
  // - example: {a:1, b: 'bbb'} => "a=1&b=bbb"
  const urlParams: string[] = [];
  for (const prop in query) {
    const v = query[prop];
    if (v !== "" && v !== undefined) {
      urlParams.push(prop + "=" + encodeURIComponent(String(v)));
    }
  }
  return urlParams.join("&");
}

// - ids of records ("ids=263,352": the url of the Compare view): the filter
// - on the ids ("id=in.263,352"), in all the views of many records
const idsToFilter = (q: queryString.ParsedQuery): queryString.ParsedQuery => {
  const ids = typeof q.ids === "string" ? q.ids : null;
  if (ids === null) return q;
  const rest = { ...q };
  delete rest.ids;
  const valid = ids
    .split(",")
    .filter((id) => /^\d+$/.test(id))
    .join(",");
  return valid && !rest.id ? { ...rest, id: "in." + valid } : rest;
};

export const parseQuery = (
  qString: string | null | undefined,
): queryString.ParsedQuery | null => {
  return qString ? idsToFilter(queryString.parse(qString)) : null;
};

// export const hasFilters = (qString) => {
//   if (!qString) {
//     return false;
//   }
//   let res = false;
//   qString
//     .slice(1)
//     .split("&")
//     .forEach((p) => {
//       if (
//         !(
//           p.startsWith("order=") ||
//           p.startsWith("page=") ||
//           p.startsWith("pageSize=")
//         )
//       ) {
//         res = true;
//         return;
//       }
//     });
//   return res;
// };

const urlModule = {
  querySearch,
  parseQuery,
  // hasFilters,
};

export default urlModule;
