// Number of records per page of the lists (List and Cards views): a
// preference of the user, saved in the browser (as the theme), the one of
// the config by default.
import config from "config";
import { lcRead, lcWrite } from "utils/localStorage";

const key = "pageSize";

// - choices of the Preferences page
export const pageSizes = [10, 20, 50, 100];

export const getPageSize = (): number => {
  const n = Number(lcRead(key));
  return pageSizes.includes(n) ? n : config.pageSize || 50;
};

export const setPageSize = (n: number): void => {
  if (pageSizes.includes(n)) lcWrite(key, String(n));
};
