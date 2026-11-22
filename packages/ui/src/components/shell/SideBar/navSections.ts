// Sections of the menu (worlds): a section exists when models have it as
// their "world". "Add Section" makes an empty one, kept in the browser
// (localStorage) until a model is in it.
import { lcRead, lcWrite } from "utils/localStorage";

const key = "nav-sections";

export const readEmptySections = (): string[] => {
  try {
    const list = JSON.parse(lcRead(key) || "[]");
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
};

export const writeEmptySections = (list: string[]): void => {
  try {
    lcWrite(key, JSON.stringify(list));
  } catch {
    // - no storage (private mode...): the section is kept until reload
  }
};

export const addEmptySection = (list: string[], name: string): string[] =>
  list.includes(name) ? list : [...list, name];

export const renameEmptySection = (
  list: string[],
  from: string,
  to: string,
): string[] =>
  list.includes(to)
    ? list.filter((s) => s !== from)
    : list.map((s) => (s === from ? to : s));

export const removeEmptySection = (list: string[], name: string): string[] =>
  list.filter((s) => s !== name);
