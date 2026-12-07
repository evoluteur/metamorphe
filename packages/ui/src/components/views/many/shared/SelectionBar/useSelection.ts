// Evolutility-UI-React :: /views/many/shared/SelectionBar/useSelection.ts

// Records checked in the List and Cards views (ids): the actions on all of
// them are in the SelectionBar. Only the records of the current page count.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useState } from "react";
import type { RecordData } from "types/model";

export const useSelection = (
  data: RecordData[] | undefined,
  enabled: boolean,
) => {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const picked = enabled
    ? (data || []).filter((d) => checked.has(String(d.id)))
    : [];
  const isChecked = (d: RecordData) => checked.has(String(d.id));
  const toggle = (id: string) =>
    setChecked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allPicked = !!data?.length && picked.length === data.length;
  const toggleAll = () =>
    setChecked(
      allPicked ? new Set() : new Set((data || []).map((d) => String(d.id))),
    );
  const clear = () => setChecked(new Set());
  return { picked, isChecked, toggle, allPicked, toggleAll, clear };
};

export default useSelection;
