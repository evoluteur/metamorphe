// Evolutility-UI-React :: /views/one/shared/JsonView/JsonView.tsx

// "JSON" mode of the Browse and Edit views (url "?json=1", from the menu ⋮):
// the record as JSON in the code editor (read only), instead of the form.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { i18n_actions } from "i18n/i18n";
import Button from "components/ui/Button/Button";
import Spinner from "components/ui/Spinner/Spinner";
import type { RecordData } from "types/model";

import "./JsonView.scss";

const CodeEditor = lazy(() => import("components/ui/CodeEditor/CodeEditor"));

export const jsonParam = "json";

// - true when the view is in "JSON" mode
export const useJsonMode = (): boolean => {
  const [searchParams] = useSearchParams();
  return searchParams.get(jsonParam) === "1";
};

export interface JsonViewProps {
  /** The record (in Edit: w/ the changes not saved yet) */
  data: RecordData;
}

const JsonView = ({ data }: JsonViewProps) => {
  const [, setSearchParams] = useSearchParams();
  const json = useMemo(() => JSON.stringify(data, null, 2), [data]);

  const close = () =>
    setSearchParams(
      (sp) => {
        sp.delete(jsonParam);
        return sp;
      },
      { replace: true },
    );

  const copy = () =>
    navigator.clipboard
      ?.writeText(json)
      .then(() => toast.success(i18n_actions.copied))
      .catch((err: Error) => toast.error(err.message));

  return (
    <div className="evo-json-view" data-testid="json-view">
      <div className="evo-layout-bar noprint" role="toolbar">
        <span>{i18n_actions.json}</span>
        <Button label={i18n_actions.copy} onClick={copy} />
        <Button type="primary" label={i18n_actions.close} onClick={close} />
      </div>
      <Suspense fallback={<Spinner />}>
        <CodeEditor
          value={json}
          onChange={() => {}}
          readOnly
          ariaLabel={i18n_actions.json}
          minHeight="300px"
        />
      </Suspense>
    </div>
  );
};

export default JsonView;
