// Sections of the menu (worlds): a section exists when models have it as
// their "world". "Add Section" makes an empty one, kept in the browser
// (localStorage) until a model is in it.
// The sections the user collapsed are kept in the browser too.
import { lcRead, lcWrite } from "utils/localStorage";

const readList = (key: string): string[] => {
  try {
    const list = JSON.parse(lcRead(key) || "[]");
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
};

const writeList = (key: string, list: string[]): void => {
  try {
    lcWrite(key, JSON.stringify(list));
  } catch {
    // - no storage (private mode...): kept until reload
  }
};

export const readEmptySections = (): string[] => readList("nav-sections");
export const writeEmptySections = (list: string[]): void =>
  writeList("nav-sections", list);

// - sections collapsed by the user
export const readClosedSections = (): string[] => readList("nav-closed");
export const writeClosedSections = (list: string[]): void =>
  writeList("nav-closed", list);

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
