// New record form shown in a floating panel (see components/shell/NewRecordPanel).
// The "+" icons call openNewRecord(entity); the panel is mounted once in the app.

import { useSyncExternalStore } from "react";

let entity: string | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const openNewRecord = (e: string) => {
  entity = e;
  emit();
};

export const closeNewRecord = () => {
  entity = null;
  emit();
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Entity of the new record being created (null: panel closed) */
export const useNewRecordEntity = () =>
  useSyncExternalStore(subscribe, () => entity);

/** onClick for a "+" link: opens the panel (the link still works w/ ctrl/cmd click) */
export const onClickNew =
  (e: string) =>
  (evt: { preventDefault: () => void; metaKey: boolean; ctrlKey: boolean }) => {
    if (evt.metaKey || evt.ctrlKey) return;
    evt.preventDefault();
    openNewRecord(e);
  };
