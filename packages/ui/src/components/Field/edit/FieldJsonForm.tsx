// Evolutility-UI-React :: /field/edit/FieldJsonForm.tsx

// Value of a field of type "json" w/ a JSON Schema: a form generated from the
// properties of the schema (one field per property, nested forms for objects).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useMemo } from "react";
import Field from "components/Field/Field";
import {
  fieldChangeToProp,
  jsonObject,
  propToFieldValue,
  schemaFields,
} from "utils/jsonSchema";
import type {
  Field as FieldDef,
  FieldChangeArg,
  FieldOnChange,
} from "types/model";

import "./FieldJsonForm.scss";

export interface FieldJsonFormProps {
  /** Field of type "json" w/ a schema */
  fieldDef: FieldDef;
  /** JSON value (object, or JSON text) */
  value?: unknown;
  /** Called w/ { target: { id, value: {...} } } */
  onChange?: FieldOnChange;
  readOnly?: boolean;
}

const FieldJsonForm = ({
  fieldDef,
  value,
  onChange,
  readOnly = false,
}: FieldJsonFormProps) => {
  const propFields = useMemo(
    () => (fieldDef.schema ? schemaFields(fieldDef.schema, fieldDef.id) : []),
    [fieldDef.schema, fieldDef.id],
  );
  const obj = jsonObject(value);

  const propChange = (key: string, f: FieldDef) => (evt: FieldChangeArg) => {
    const v = fieldChangeToProp(f, evt);
    const newObj = { ...obj };
    if (v === undefined) {
      delete newObj[key];
    } else {
      newObj[key] = v;
    }
    onChange?.({ target: { id: fieldDef.id, value: newObj } });
  };

  return (
    <div className="evo-json-form evol-fset" data-testid="json-form">
      {propFields.map(({ key, field, width }) => (
        <Field
          key={key}
          fieldDef={field}
          width={width}
          value={propToFieldValue(field, obj[key])}
          readOnly={readOnly}
          onChange={readOnly ? null : propChange(key, field)}
        />
      ))}
    </div>
  );
};

export default FieldJsonForm;
