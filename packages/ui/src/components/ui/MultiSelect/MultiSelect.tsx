// Evolutility-UI-React :: /ui/MultiSelect/MultiSelect.tsx

// Dropdown button w/ a list of checkboxes (several values can be selected).
// The button shows the label and the selection ("Category: Work, Home").

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useId, useRef, useState } from "react";
import classnames from "classnames";
import { i18n_filters } from "i18n/i18n";
import { pixPath } from "utils/format";

import "./MultiSelect.scss";

export interface MultiSelectOption {
  id: string | number;
  text: string;
  icon?: string;
}

export interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  /** Ids of the selected values (as text) */
  value: string[];
  onChange: (value: string[]) => void;
}

// - more selected values than this: their number instead of their names
const maxNames = 2;

const MultiSelect = ({ label, options, value, onChange }: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  // - close on click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.filter((o) => value.includes(String(o.id)));
  const summary =
    selected.length > maxNames
      ? String(selected.length)
      : selected.map((o) => o.text).join(", ");

  const toggle = (id: string) =>
    onChange(
      value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
    );

  return (
    <div
      className={classnames("evo-multiselect", { active: selected.length > 0 })}
      ref={ref}
    >
      <button
        type="button"
        className="evo-multiselect-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        {label}
        {summary && <b>: {summary}</b>}
        <span className="evo-multiselect-caret" aria-hidden="true" />
      </button>
      {open && (
        <div
          className="evo-multiselect-list"
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          aria-label={label}
        >
          {options.length === 0 && (
            <div className="evo-multiselect-none">{i18n_filters.noValues}</div>
          )}
          {options.map((o) => {
            const id = String(o.id);
            return (
              <label key={id} role="option" aria-selected={value.includes(id)}>
                <input
                  type="checkbox"
                  checked={value.includes(id)}
                  onChange={() => toggle(id)}
                />
                {o.icon && <img src={pixPath + o.icon} alt="" />}
                {o.text}
              </label>
            );
          })}
          {selected.length > 0 && (
            <button
              type="button"
              className="evo-multiselect-clear"
              onClick={() => onChange([])}
            >
              {i18n_filters.clear}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
