// @metamorphe/ui :: /ui/MarkdownEditor/MarkdownEditor.tsx

// Markdown editor (MDXEditor): what you see is what you get, the value is
// Markdown text. Also shows Markdown read-only (Browse view).
// Loaded only when needed (lazy): see FieldMarkdownEdit and FieldMarkdown.

// https://mdxeditor.dev
// (c) 2026 Olivier Giulieri

import { useEffect, useRef, useSyncExternalStore } from "react";
import classnames from "classnames";
import {
  MDXEditor,
  type MDXEditorMethods,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  linkPlugin,
  linkDialogPlugin,
  tablePlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  markdownShortcutPlugin,
  toolbarPlugin,
  UndoRedo,
  Separator,
  BoldItalicUnderlineToggles,
  CodeToggle,
  BlockTypeSelect,
  ListsToggle,
  CreateLink,
  InsertTable,
  InsertThematicBreak,
} from "@mdxeditor/editor";
import { getTheme, subscribeTheme } from "utils/theme";

import "@mdxeditor/editor/style.css";
import "./MarkdownEditor.scss";

// - languages of the code blocks ("" for plain text)
const codeLanguages = {
  "": "Text",
  bash: "Bash",
  css: "CSS",
  html: "HTML",
  js: "JavaScript",
  json: "JSON",
  python: "Python",
  sql: "SQL",
  ts: "TypeScript",
};

// - Markdown w/o the toolbar (also for the read-only view)
const basePlugins = () => [
  headingsPlugin(),
  listsPlugin(),
  quotePlugin(),
  thematicBreakPlugin(),
  linkPlugin(),
  tablePlugin(),
  codeBlockPlugin({ defaultCodeBlockLanguage: "" }),
  codeMirrorPlugin({ codeBlockLanguages: codeLanguages }),
];

const toolbar = () => (
  <>
    <UndoRedo />
    <Separator />
    {/* - no underline in Markdown */}
    <BoldItalicUnderlineToggles options={["Bold", "Italic"]} />
    <CodeToggle />
    <Separator />
    <BlockTypeSelect />
    <ListsToggle options={["bullet", "number"]} />
    <Separator />
    <CreateLink />
    <InsertTable />
    <InsertThematicBreak />
  </>
);

const editPlugins = () => [
  ...basePlugins(),
  linkDialogPlugin(),
  markdownShortcutPlugin(),
  toolbarPlugin({ toolbarContents: toolbar }),
];

export interface MarkdownEditorProps {
  /** Markdown text */
  value: string;
  /** Called w/ the Markdown text after each change */
  onChange?: (markdown: string) => void;
  readOnly?: boolean;
  ariaLabel?: string;
  /** Height of the text area (CSS, ex: "8em") */
  minHeight?: string;
}

const MarkdownEditor = ({
  value,
  onChange,
  readOnly = false,
  ariaLabel,
  minHeight,
}: MarkdownEditorProps) => {
  const ref = useRef<MDXEditorMethods>(null);
  // - last value of the editor: a new value from outside (ex: form reset) is
  //   given to the editor, not the one it just sent
  const last = useRef(value);
  const theme = useSyncExternalStore(subscribeTheme, getTheme);

  useEffect(() => {
    if (value !== last.current) {
      last.current = value;
      ref.current?.setMarkdown(value);
    }
  }, [value]);

  return (
    <div
      className={classnames("evo-md", {
        "evo-md-readonly": readOnly,
      })}
      style={minHeight ? { ["--evo-md-height" as string]: minHeight } : {}}
    >
      <MDXEditor
        ref={ref}
        markdown={value}
        readOnly={readOnly}
        className={classnames({ "dark-theme": theme === "dark" })}
        contentEditableClassName="evo-md-content"
        plugins={readOnly ? basePlugins() : editPlugins()}
        onChange={(md, initialNormalize) => {
          // - the editor rewrites the text when it loads: not a change
          if (initialNormalize || md === last.current) return;
          last.current = md;
          onChange?.(md);
        }}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      />
    </div>
  );
};

export default MarkdownEditor;
