// Evolutility-UI-React :: /field/edit/FieldSlider.tsx

// Number between min and max as a slider (fields w/ widget "slider"), w/ its
// value beside it and the min and max below it. An empty value is shown
// as "–" (the slider is faded until it is moved).

// (c) 2026 Olivier Giulieri

import { memo } from "react";
import classnames from "classnames";
import { fieldTypes as ft } from "utils/dico";
import type { Field, FieldOnChange } from "types/model";

import "./FieldSlider.scss";

export interface FieldSliderProps {
  fieldDef: Field;
  value?: unknown;
  onChange: FieldOnChange;
}

/** Is the value empty (null, undefined, "") */
export const isEmptyNumber = (v: unknown) =>
  v === null || v === undefined || v === "";

const FieldSlider = memo(
  ({ fieldDef: f, value, onChange }: FieldSliderProps) => {
    const min = f.min ?? 0;
    const max = f.max ?? 100;
    const empty = isEmptyNumber(value);
    const n = empty ? min : Number(value);
    return (
      <div className={classnames("evo-fld-slider", { empty })}>
        <div className="evo-fld-slider-row">
          <input
            id={f.id}
            type="range"
            min={min}
            max={max}
            step={f.type === ft.int ? 1 : 0.1}
            value={n}
            aria-valuetext={empty ? "–" : String(n)}
            onChange={onChange}
            data-testid="field-slider"
          />
          <output htmlFor={f.id} className="evo-fld-slider-value">
            {empty ? "–" : n}
          </output>
        </div>
        <div className="evo-fld-slider-scale" aria-hidden="true">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      </div>
    );
  },
);

export default FieldSlider;
