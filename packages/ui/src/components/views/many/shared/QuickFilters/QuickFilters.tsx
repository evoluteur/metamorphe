// Evolutility-UI-React :: /views/many/shared/QuickFilters/QuickFilters.tsx

// Quick filters of the List and Cards views: a multiselect dropdown for each
// list field (lov) of the model (and the visibility). The selected values
// go in the url like the other filters: "category=in.1,2".

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo } from "react";
import { useLOVs } from "dao/queries";
import { fieldTypes as ft } from "utils/dico";
import { filterFields } from "utils/advancedFilter";
import MultiSelect from "components/ui/MultiSelect/MultiSelect";
import type { Field, Model } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./QuickFilters.scss";

/** Fields w/ a quick filter: the list fields (lov) of the model */
export const quickFilterFields = (model: Model): Field[] =>
  filterFields(model).filter(
    (f) => f.type === ft.lov && !f.isArray && !f.id.includes("."),
  );

/** Selected values of a field ("in.1,2" -> ["1", "2"]; also "eq.1" and
 *  "1", as in urls written by hand or by the chat) */
export const selectedValues = (query: ManyQueryOptions, fid: string) => {
  const v = String(query[fid] ?? "");
  if (v.startsWith("in.")) return v.slice(3).split(",").filter(Boolean);
  if (v.startsWith("eq.")) return v.slice(3) ? [v.slice(3)] : [];
  return v && !v.includes(".") && v !== "null" && v !== "nn" ? [v] : [];
};

/** Query w/ the selected values of a field (back to the first page) */
export const setSelectedValues = (
  query: ManyQueryOptions,
  fid: string,
  values: string[],
): ManyQueryOptions => {
  const q: ManyQueryOptions = { ...query };
  delete q.page;
  if (values.length) {
    q[fid] = "in." + values.join(",");
  } else {
    delete q[fid];
  }
  return q;
};

export interface QuickFiltersProps {
  entity: string;
  model: Model;
  query: ManyQueryOptions;
  onChange: (query: ManyQueryOptions) => void;
}

const QuickFilters = ({
  entity,
  model,
  query,
  onChange,
}: QuickFiltersProps) => {
  const fields = useMemo(() => quickFilterFields(model), [model]);
  // - lists of values not in the model (one request for all)
  const lovIds = useMemo(
    () => fields.filter((f) => !f.list?.length).map((f) => f.id),
    [fields],
  );
  const lovs = useLOVs(entity, lovIds.length ? lovIds : undefined);
  if (!fields.length) return null;
  return (
    <div className="evo-quick-filters" data-testid="quick-filters">
      {fields.map((f) => (
        <MultiSelect
          key={f.id}
          label={f.labelShort || f.label}
          options={(f.list?.length ? f.list : lovs.data?.[f.id]) || []}
          value={selectedValues(query, f.id)}
          onChange={(values) =>
            onChange(setSelectedValues(query, f.id, values))
          }
        />
      ))}
    </div>
  );
};

export default QuickFilters;
