// Evolutility-UI-React :: /views/many/MassUpdate/ChangeRow.tsx

// One change of the Mass update form: field, operation and value.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { i18n_massUpdate as i18n } from "i18n/i18n";
import { massOps, opHasValue, valueKind, type MassOp } from "utils/massUpdate";
import type { Field, LovListItem } from "types/model";

export interface ChangeRowProps {
  /** Fields which can be picked (the ones not used by other changes) */
  fields: Field[];
  field: Field;
  op: MassOp;
  value: string;
  value2: string;
  /** List of values of the field (lov fields) */
  list: LovListItem[];
  onField: (fieldId: string) => void;
  onOp: (op: MassOp) => void;
  onValue: (value: string) => void;
  onValue2: (value: string) => void;
  /** Without it the change can't be removed */
  onRemove?: () => void;
}

const ChangeRow = ({
  fields,
  field,
  op,
  value,
  value2,
  list,
  onField,
  onOp,
  onValue,
  onValue2,
  onRemove,
}: ChangeRowProps) => {
  const kind = valueKind(field, op);

  const valueInput = () => {
    if (kind === "bool") {
      return (
        <select
          className="form-control"
          aria-label={i18n.value}
          value={value || "true"}
          onChange={(evt) => onValue(evt.target.value)}
        >
          <option value="true">{i18n.yes}</option>
          <option value="false">{i18n.no}</option>
        </select>
      );
    }
    if (kind === "lov") {
      return (
        <select
          className="form-control"
          aria-label={i18n.value}
          value={value}
          onChange={(evt) => onValue(evt.target.value)}
        >
          <option value="" />
          {list.map((li) => (
            <option key={li.id} value={li.id}>
              {li.text}
            </option>
          ))}
        </select>
      );
    }
    const type =
      kind === "date"
        ? "date"
        : kind === "number" || kind === "days"
          ? "number"
          : "text";
    return (
      <input
        className="form-control"
        type={type}
        step={kind === "number" ? "any" : undefined}
        aria-label={i18n.value}
        placeholder={i18n.value}
        value={value}
        onChange={(evt) => onValue(evt.target.value)}
      />
    );
  };

  return (
    <div className="evo-mass-row" data-testid="massupdate-change">
      <label>
        {i18n.field}
        <select
          className="form-control"
          value={field.id}
          onChange={(evt) => onField(evt.target.value)}
        >
          {fields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.labelShort || f.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {i18n.operation}
        <select
          className="form-control"
          value={op}
          onChange={(evt) => onOp(evt.target.value as MassOp)}
        >
          {massOps(field).map((o) => (
            <option key={o} value={o}>
              {i18n[o]}
            </option>
          ))}
        </select>
      </label>
      {opHasValue(op) && (
        <div className="evo-mass-value">
          <span>{i18n.value}</span>
          {valueInput()}
        </div>
      )}
      {op === "replace" && (
        <label>
          {i18n.replaceWith}
          <input
            className="form-control"
            type="text"
            placeholder={i18n.replaceWith}
            value={value2}
            onChange={(evt) => onValue2(evt.target.value)}
          />
        </label>
      )}
      {onRemove && (
        <button
          type="button"
          className="evo-mass-remove"
          aria-label={i18n.removeField}
          title={i18n.removeField}
          onClick={onRemove}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ChangeRow;
