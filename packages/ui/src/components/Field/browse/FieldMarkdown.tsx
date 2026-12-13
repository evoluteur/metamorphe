// @metamorphe/ui :: /field/browse/FieldMarkdown.tsx

// Value of a field of type "markdown", formatted (headings, lists, links...)
// by the Markdown editor in read-only mode (loaded only when needed: the
// text meanwhile).

// (c) 2026 Olivier Giulieri

import { lazy, Suspense } from "react";

const MarkdownEditor = lazy(
  () => import("components/ui/MarkdownEditor/MarkdownEditor"),
);

export interface FieldMarkdownProps {
  value?: unknown;
}

const FieldMarkdown = ({ value }: FieldMarkdownProps) => {
  const text = typeof value === "string" ? value : "";
  if (!text) return null;
  return (
    <Suspense fallback={<p className="evo-browse-text">{text}</p>}>
      <MarkdownEditor value={text} readOnly />
    </Suspense>
  );
};

export default FieldMarkdown;
