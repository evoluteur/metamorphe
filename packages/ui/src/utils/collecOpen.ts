// How the records of a collection (in the Edit view) open: in a side panel
// or on their own page. A preference of the user, saved in the browser (as
// the page size), the side panel by default.
import { lcRead, lcWrite } from "utils/localStorage";

const key = "collecOpen";

export type CollecOpen = "panel" | "page";

// - choices of the Preferences page
export const collecOpens: CollecOpen[] = ["panel", "page"];

export const getCollecOpen = (): CollecOpen =>
  lcRead(key) === "page" ? "page" : "panel";

export const setCollecOpen = (v: CollecOpen): void => {
  if (collecOpens.includes(v)) lcWrite(key, v);
};
