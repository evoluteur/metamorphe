// Evolutility-UI-React :: pages/Designer/shared/ModelsPicker.tsx

// Checkboxes of the objects, by section (world), w/ a checkbox per section
// and "All" / "None": the OpenAPI spec, and the exports of the Designer.

// (c) 2026 Olivier Giulieri

import { useEffect, useRef, type ReactNode } from "react";
import { capitalize, pixPath } from "utils/format";

import "./ModelsPicker.scss";

export interface PickerItem {
  id: string;
  text?: string;
  icon?: string;
  /** After the name (ex: the number of records) */
  note?: ReactNode;
}

export interface PickerGroup {
  world: string;
  items: PickerItem[];
}

export interface ModelsPickerProps {
  groups: PickerGroup[];
  /** Ids not picked (default: all are picked) */
  excluded: string[];
  onChange: (excluded: string[]) => void;
  /** "objects", "all", "none", "other" (section w/o a world) */
  labels: Record<string, string>;
}

// - checkbox of a section (world): all its objects (checked), some of them
//   (indeterminate), or none
const GroupCheckbox = ({
  ids,
  excluded,
  onChange,
}: {
  ids: string[];
  excluded: string[];
  onChange: (excluded: string[]) => void;
}) => {
  const ref = useRef<HTMLInputElement>(null);
  const nbOut = ids.filter((id) => excluded.includes(id)).length;
  const all = nbOut === 0;
  const some = !all && nbOut < ids.length;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = some;
  }, [some]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={all}
      aria-checked={some ? "mixed" : all}
      onChange={() =>
        onChange(
          all
            ? [...excluded, ...ids.filter((id) => !excluded.includes(id))]
            : excluded.filter((id) => !ids.includes(id)),
        )
      }
    />
  );
};

const ModelsPicker = ({
  groups,
  excluded,
  onChange,
  labels,
}: ModelsPickerProps) => {
  const allIds = groups.flatMap((g) => g.items.map((m) => m.id));
  const toggle = (id: string) =>
    onChange(
      excluded.includes(id)
        ? excluded.filter((x) => x !== id)
        : [...excluded, id],
    );
  return (
    <div className="evo-models-picker">
      <div className="evo-models-picker-all">
        <b>{labels.objects}</b>
        <button type="button" onClick={() => onChange([])}>
          {labels.all}
        </button>
        <button type="button" onClick={() => onChange(allIds)}>
          {labels.none}
        </button>
      </div>
      {groups.map((g) => (
        <fieldset key={g.world}>
          <legend>
            <label>
              <GroupCheckbox
                ids={g.items.map((m) => m.id)}
                excluded={excluded}
                onChange={onChange}
              />
              {g.world ? capitalize(g.world) : labels.other}
            </label>
          </legend>
          {g.items.map((m) => (
            <label key={m.id}>
              <input
                type="checkbox"
                checked={!excluded.includes(m.id)}
                onChange={() => toggle(m.id)}
              />
              {m.icon && <img src={pixPath + m.icon} alt="" />}
              {m.text ?? m.id}
              {m.note !== undefined && (
                <span className="evo-models-picker-note">{m.note}</span>
              )}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
};

export default ModelsPicker;
