// @metamorphe/ui :: /field/edit/FieldMarkdownEdit.tsx

// Edits a field of type "markdown" w/ the Markdown editor (MDXEditor,
// loaded only when needed: a text area meanwhile).

// (c) 2026 Olivier Giulieri

import { lazy, Suspense } from "react";
import type { Field, FieldOnChange } from "types/model";

const MarkdownEditor = lazy(
  () => import("components/ui/MarkdownEditor/MarkdownEditor"),
);

export interface FieldMarkdownEditProps {
  fieldDef: Field;
  value?: unknown;
  /** Called w/ { target: { id, value } } (value: Markdown text) */
  onChange: FieldOnChange;
}

const FieldMarkdownEdit = ({
  fieldDef: f,
  value,
  onChange,
}: FieldMarkdownEditProps) => {
  const text = typeof value === "string" ? value : "";
  const lines = f.height || 6;
  return (
    <Suspense
      fallback={
        <textarea
          id={f.id}
          className="form-control"
          rows={lines}
          value={text}
          readOnly
          aria-busy="true"
          data-testid="field-markdown"
        />
      }
    >
      <MarkdownEditor
        value={text}
        onChange={(md) => onChange({ target: { id: f.id, value: md } })}
        ariaLabel={f.label}
        minHeight={`${lines * 1.5}em`}
      />
    </Suspense>
  );
};

export default FieldMarkdownEdit;
