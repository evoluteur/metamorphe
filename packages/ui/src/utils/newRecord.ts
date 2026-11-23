// New record form shown in a floating panel (see components/shell/NewRecordPanel).
// The "+" icons call openNewRecord(entity); the panel is mounted once in the app.
// The chat opens it w/ values filled in (openNewRecord(entity, values)).

import { useSyncExternalStore } from "react";

export interface NewRecord {
  entity: string;
  /** Values filled in (by field id, as sent to the API) */
  values?: Record<string, unknown>;
  /** Changes each time the panel is opened (new form) */
  key: number;
}

let current: NewRecord | null = null;
let count = 0;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const openNewRecord = (e: string, values?: Record<string, unknown>) => {
  current = { entity: e, values, key: ++count };
  emit();
};

export const closeNewRecord = () => {
  current = null;
  emit();
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** New record being created (null: panel closed) */
export const useNewRecord = () =>
  useSyncExternalStore(subscribe, () => current);

/** Entity of the new record being created (null: panel closed) */
export const useNewRecordEntity = () =>
  useSyncExternalStore(subscribe, () => current?.entity ?? null);

/** onClick for a "+" link: opens the panel (the link still works w/ ctrl/cmd click) */
export const onClickNew =
  (e: string) =>
  (evt: { preventDefault: () => void; metaKey: boolean; ctrlKey: boolean }) => {
    if (evt.metaKey || evt.ctrlKey) return;
    evt.preventDefault();
    openNewRecord(e);
  };
