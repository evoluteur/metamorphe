// Evolutility-UI-React :: /views/many/shared/FiltersBar/FilterForm.tsx

// Form to add or edit one filter (field, condition, value). A few
// conditions: option buttons, more: a dropdown.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { Fragment, useState, type FormEvent } from "react";
import classnames from "classnames";
import { i18n_filters as i18n, i18n_actions } from "i18n/i18n";
import { fieldTypes as ft } from "utils/dico";
import {
  startsFilterGroup,
  fieldOperators,
  needsValue,
  type Filter,
  type FilterOperator,
} from "utils/advancedFilter";
import type { Field, LovListItem } from "types/model";

export interface FilterFormProps {
  /** Fields which can be filtered */
  fields: Field[];
  /** Filter being edited (or initial values for a new one) */
  filter: Filter;
  /** Lists of values for lov fields */
  getList: (f: Field) => LovListItem[];
  onApply: (flt: Filter) => void;
  onCancel: () => void;
  /** A single field (no list of fields to choose from) */
  fixedField?: boolean;
  /** Operators not offered (ex: "in" when the values are shown elsewhere) */
  excludeOperators?: FilterOperator[];
}

// - fewer than 8 conditions (ex: favorite, empty or not): option
// - buttons instead of a dropdown
const maxOptionButtons = 7;

const inputType = (f: Field) => {
  switch (f.type) {
    case ft.int:
    case ft.dec:
    case ft.money:
      return "number";
    case ft.date:
      return "date";
    case ft.time:
      return "time";
    default:
      return "text";
  }
};

const FilterForm = ({
  fields,
  filter,
  getList,
  onApply,
  onCancel,
  fixedField = false,
  excludeOperators,
}: FilterFormProps) => {
  const [flt, setFlt] = useState<Filter>(filter);
  const field = fields.find((f) => f.id === flt.fieldId) || fields[0];
  // - a range of a chart or of the calendar ("bw": to excluded) is shown as
  //   "is between" (in place of "bt", both included), w/ its 2 values
  const operators = field
    ? fieldOperators(field)
        .filter((op) => !excludeOperators?.includes(op))
        .map((op) => (op === "bt" && filter.operator === "bw" ? "bw" : op))
    : [];
  const hasValue = needsValue(flt.operator);
  // - "is between": 2 values ("from,to"), both needed
  const isRangeOp = (op: FilterOperator) => op === "bt" || op === "bw";
  const isRange = isRangeOp(flt.operator);
  const [from = "", to = ""] = isRange ? flt.value.split(",") : [];
  const canApply =
    !!field &&
    (!hasValue || (isRange ? from !== "" && to !== "" : flt.value !== ""));
  const changeOperator = (operator: FilterOperator) => {
    // - to or from "is between": the first value is kept
    const value =
      isRangeOp(operator) !== isRange ? flt.value.split(",")[0] : flt.value;
    setFlt({ ...flt, operator, value });
  };

  const changeField = (fieldId: string) => {
    const f = fields.find((f) => f.id === fieldId);
    setFlt({
      fieldId,
      operator: f ? fieldOperators(f)[0] : "eq",
      value: "",
    });
  };

  const toggleItem = (id: string) => {
    const ids = flt.value ? flt.value.split(",") : [];
    const newIds = ids.includes(id)
      ? ids.filter((i) => i !== id)
      : [...ids, id];
    setFlt({ ...flt, value: newIds.join(",") });
  };

  const onSubmit = (evt: FormEvent) => {
    evt.preventDefault();
    if (canApply) {
      onApply(hasValue ? flt : { ...flt, value: "" });
    }
  };

  const valueInput = () => {
    if (!field || !hasValue) {
      return null;
    }
    if (flt.operator === "in") {
      const list = getList(field);
      const ids = flt.value ? flt.value.split(",") : [];
      return (
        <div className="evo-filter-lov" role="group" aria-label={i18n.value}>
          {list.length
            ? list.map((li) => (
                <label key={li.id}>
                  <input
                    type="checkbox"
                    checked={ids.includes(String(li.id))}
                    onChange={() => toggleItem(String(li.id))}
                  />
                  {li.text}
                </label>
              ))
            : i18n.noValues}
        </div>
      );
    }
    if (isRange) {
      const input = (
        v: string,
        label: string,
        onChange: (v: string) => void,
      ) => (
        <input
          className="form-control"
          type={inputType(field)}
          step={inputType(field) === "number" ? "any" : undefined}
          aria-label={label}
          placeholder={label}
          value={v}
          onChange={(evt) => onChange(evt.target.value)}
        />
      );
      return (
        <span className="evo-filter-range">
          {input(from, i18n.valueFrom, (v) =>
            setFlt({ ...flt, value: v + "," + to }),
          )}
          {input(to, i18n.valueTo, (v) =>
            setFlt({ ...flt, value: from + "," + v }),
          )}
        </span>
      );
    }
    return (
      <input
        className="form-control"
        type={inputType(field)}
        step={inputType(field) === "number" ? "any" : undefined}
        aria-label={i18n.value}
        placeholder={i18n.value}
        value={flt.value}
        autoFocus
        onChange={(evt) => setFlt({ ...flt, value: evt.target.value })}
      />
    );
  };

  return (
    <form
      // - option buttons: Apply and Cancel on the next line, below them
      className={classnames("evo-filter-form", {
        "with-ops": operators.length <= maxOptionButtons,
      })}
      onSubmit={onSubmit}
      data-testid="filterform"
    >
      {!fixedField && (
        <select
          className="form-control"
          aria-label={i18n.field}
          value={field?.id}
          onChange={(evt) => changeField(evt.target.value)}
        >
          {fields.map((f, idx) => (
            <Fragment key={f.id}>
              {/* - separator before favorite... and before created, updated... */}
              {startsFilterGroup(fields, idx) && <hr />}
              <option value={f.id}>{f.labelShort || f.label}</option>
            </Fragment>
          ))}
        </select>
      )}
      {operators.length <= maxOptionButtons ? (
        <div
          className="evo-filter-ops"
          role="radiogroup"
          aria-label={i18n.operator}
        >
          {operators.map((op) => (
            <label
              key={op}
              className={classnames({ active: flt.operator === op })}
            >
              <input
                type="radio"
                name={"op-" + field?.id}
                value={op}
                checked={flt.operator === op}
                onChange={() => changeOperator(op)}
              />
              {i18n[op]}
            </label>
          ))}
        </div>
      ) : (
        <select
          className="form-control"
          aria-label={i18n.operator}
          value={flt.operator}
          onChange={(evt) => changeOperator(evt.target.value as FilterOperator)}
        >
          {operators.map((op) => (
            <option key={op} value={op}>
              {i18n[op]}
            </option>
          ))}
        </select>
      )}
      {valueInput()}
      <div className="evo-filter-form-btns">
        <button type="submit" className="btn btn-primary" disabled={!canApply}>
          {i18n.apply}
        </button>
        <button type="button" className="btn btn-default" onClick={onCancel}>
          {i18n_actions.cancel}
        </button>
      </div>
    </form>
  );
};

export default FilterForm;
