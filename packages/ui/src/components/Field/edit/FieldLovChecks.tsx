// Evolutility-UI-React :: /field/edit/FieldLovChecks.tsx

// Edits a list of values w/ many values (lov w/ isArray, w/o object, ex:
// the genres of a movie): a checkbox per value of its list.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { memo } from "react";
import { i18n_filters } from "i18n/i18n";
import type { Field, FieldOnChange, LovValue } from "types/model";

import "./FieldLovChecks.scss";

export interface FieldLovChecksProps {
  /** Field metadata (lov w/ isArray and a list) */
  fieldDef: Field;
  /** Called w/ { target: { id, value: [{ id, name }...] } } */
  onChange: FieldOnChange;
  /** Values picked: [{ id, name }] (or their ids) */
  value?: unknown;
}

// - id of a value ({ id, name } or the id itself)
const idOf = (v: unknown) =>
  String(v !== null && typeof v === "object" ? (v as LovValue).id : v);

const FieldLovChecks = memo(
  ({ fieldDef: f, onChange, value }: FieldLovChecksProps) => {
    const picked = (Array.isArray(value) ? value : []).map(idOf);
    const list = f.list || [];
    const toggle = (id: string) => {
      const ids = picked.includes(id)
        ? picked.filter((x) => x !== id)
        : [...picked, id];
      // - in the order of the list
      onChange({
        target: {
          id: f.id,
          value: list
            .filter((li) => ids.includes(String(li.id)))
            .map((li) => ({ id: li.id, name: li.text })),
        },
      });
    };
    return (
      <div
        className="evo-fld-checks"
        role="group"
        aria-label={f.label}
        data-testid={"field-checks-" + f.id}
      >
        {list.length
          ? list.map((li) => (
              <label key={String(li.id)}>
                <input
                  type="checkbox"
                  checked={picked.includes(String(li.id))}
                  onChange={() => toggle(String(li.id))}
                />
                {li.text}
              </label>
            ))
          : i18n_filters.noValues}
      </div>
    );
  },
);

export default FieldLovChecks;
