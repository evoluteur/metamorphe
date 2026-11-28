// Evolutility-UI-React :: /field/edit/FieldArrayEdit.tsx

// Edits a field w/ many values (isArray): one input per value, plus add/remove.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { memo, useCallback, useMemo } from "react";
import Icon from "components/ui/Icon/Icon";
import { i18n_actions } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import type { Field, FieldChangeArg, FieldOnChange } from "types/model";
import FieldElemEdit from "./FieldElemEdit";

import "./FieldArrayEdit.scss";

export interface FieldArrayEditProps {
  /** Field metadata (w/ isArray) */
  fieldDef: Field;
  /** Called w/ { target: { id, value: [...values] } } */
  onChange: FieldOnChange;
  /** List of values */
  value?: unknown;
}

const FieldArrayEdit = memo(
  ({ fieldDef, onChange, value }: FieldArrayEditProps) => {
    const f = fieldDef;
    const items = useMemo(
      () => (Array.isArray(value) ? (value as unknown[]) : []),
      [value],
    );
    // - field for a single value
    const itemDef = useMemo(() => ({ ...f, isArray: false }), [f]);

    const change = useCallback(
      (newItems: unknown[]) =>
        onChange({ target: { id: f.id, value: newItems } }),
      [f.id, onChange],
    );
    const itemValue = (evt: FieldChangeArg) =>
      "target" in evt
        ? evt.target.value
        : // - a record picked in the typeahead (lov w/ an object): { id, name }
          f.type === ft.lov && "label" in evt
          ? { id: evt.value, name: (evt as { label?: string }).label ?? "" }
          : evt.value;

    return (
      <div className="evo-fld-array" data-testid={"field-array-" + f.type}>
        {items.map((item, idx) => (
          <div className="evo-fld-array-item" key={idx}>
            <FieldElemEdit
              fieldDef={itemDef}
              value={item}
              onChange={(evt) =>
                change(items.map((v, i) => (i === idx ? itemValue(evt) : v)))
              }
            />
            <button
              type="button"
              className="btn btn-default evo-fld-array-remove"
              title={i18n_actions.removeValue}
              aria-label={i18n_actions.removeValue}
              onClick={() => change(items.filter((_, i) => i !== idx))}
            >
              <Icon name="close" theme="none" size="small" />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-default evo-fld-array-add"
          onClick={() => change([...items, ""])}
        >
          <Icon name="add" theme="none" size="small" />
          {i18n_actions.addValue}
        </button>
      </div>
    );
  },
);

export default FieldArrayEdit;
