// Compare view (records side by side): most records, ids in the url.

// - most records compared (columns)
export const compareMax = 5;

// - ids of the records in the url ("ids=1,2,3"), w/o duplicates
export const compareIds = (param: string | null): string[] =>
  [...new Set((param || "").split(",").filter(Boolean))].slice(0, compareMax);

// - url of the Compare view of records (relative to a view of the object)
export const compareUrl = (entity: string, ids: (string | number)[]) =>
  `../${entity}/compare?ids=` + ids.join(",");
