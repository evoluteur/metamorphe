// Evolutility-UI-React :: /field/edit/FieldJsonEdit.tsx

// Edits a field of type "json":
// - JSON5 in the code editor (CodeMirror, loaded only when needed), checked
//   against the JSON Schema of the field if it has one
// - w/ a JSON Schema: a form generated from it, and a toggle Form / JSON

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useState } from "react";
import classnames from "classnames";
import { i18n_actions } from "i18n/i18n";
import { jsonString } from "utils/format";
import { hasSchemaForm, isJsonObject } from "utils/jsonSchema";
import FieldJsonForm from "./FieldJsonForm";
import type { Field, FieldOnChange } from "types/model";
import type { JSONSchema7 } from "json-schema";

import "./FieldJsonEdit.scss";

const CodeEditor = lazy(() => import("components/ui/CodeEditor/CodeEditor"));

export interface FieldJsonEditProps {
  fieldDef: Field;
  /** JSON value (object), or the text typed */
  value?: unknown;
  /** Called w/ { target: { id, value } } (value: text, or object from the form) */
  onChange: FieldOnChange;
}

const FieldJsonEdit = ({
  fieldDef: f,
  value,
  onChange,
}: FieldJsonEditProps) => {
  const withForm = hasSchemaForm(f);
  const [mode, setMode] = useState<"form" | "json">(withForm ? "form" : "json");
  const text = jsonString(value);
  const canForm = isJsonObject(value);
  const lines = f.height || 4;

  const editor = (
    <Suspense
      fallback={
        <textarea
          className="form-control"
          rows={lines}
          value={text}
          readOnly
          aria-busy="true"
        />
      }
    >
      <CodeEditor
        value={text}
        onChange={(t) => onChange({ target: { id: f.id, value: t } })}
        schema={(f.schema as JSONSchema7 | undefined) || null}
        ariaLabel={f.label}
        minHeight={`calc(${lines} * 1.4em + 8px)`}
      />
    </Suspense>
  );

  if (!withForm) {
    return (
      <div className="evo-json-edit" data-testid="field-json">
        {editor}
      </div>
    );
  }
  const showForm = mode === "form" && canForm;
  return (
    <div className="evo-json-edit" data-testid="field-json">
      <div
        className="evo-json-modes"
        role="group"
        aria-label={i18n_actions.jsonView}
      >
        <button
          type="button"
          className={classnames({ active: showForm })}
          aria-pressed={showForm}
          disabled={!canForm}
          title={canForm ? undefined : i18n_actions.jsonInvalid}
          onClick={() => setMode("form")}
        >
          {i18n_actions.form}
        </button>
        <button
          type="button"
          className={classnames({ active: !showForm })}
          aria-pressed={!showForm}
          onClick={() => setMode("json")}
        >
          {i18n_actions.json}
        </button>
      </div>
      {showForm ? (
        <FieldJsonForm fieldDef={f} value={value} onChange={onChange} />
      ) : (
        editor
      )}
    </div>
  );
};

export default FieldJsonEdit;
