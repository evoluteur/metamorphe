// Evolutility-UI-React :: pages/Designer/OpenApi/OpenApi.tsx

// OpenAPI spec of the REST API, generated (by the API) from the models:
// choose the objects, see the spec, copy or download it (openapi.json).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import config from "config";
import { i18n_openapi as i18n } from "i18n/i18n";
import { useOpenApi } from "dao/queries";
import { capitalize, pixPath } from "utils/format";
import { useModelsVersion } from "utils/moMa";
import { getDemosMenuByWorld } from "components/shell/SideBar/appMenus";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";

import "./OpenApi.scss";

const CodeEditor = lazy(() => import("components/ui/CodeEditor/CodeEditor"));

// - page of the API docs (Swagger UI), served by the API
const docsUrl = (): string | null => {
  try {
    return new URL(config.apiPath).origin + "/api-docs.html";
  } catch {
    return null;
  }
};

// - checkbox of a section (world): all its objects (checked), some of them
//   (indeterminate), or none
const GroupCheckbox = ({
  ids,
  excluded,
  onChange,
}: {
  ids: string[];
  excluded: string[];
  onChange: (excluded: string[]) => void;
}) => {
  const ref = useRef<HTMLInputElement>(null);
  const nbOut = ids.filter((id) => excluded.includes(id)).length;
  const all = nbOut === 0;
  const some = !all && nbOut < ids.length;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = some;
  }, [some]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={all}
      aria-checked={some ? "mixed" : all}
      onChange={() =>
        onChange(
          all
            ? [...excluded, ...ids.filter((id) => !excluded.includes(id))]
            : excluded.filter((id) => !ids.includes(id)),
        )
      }
    />
  );
};

const OpenApi = () => {
  useModelsVersion();
  const groups = getDemosMenuByWorld({ all: true });
  const allIds = groups.flatMap((g) => g.items.map((m) => m.id));
  // - objects not in the spec (default: all are in it)
  const [excluded, setExcluded] = useState<string[]>([]);
  const selected = allIds.filter((id) => !excluded.includes(id));
  // - all the objects: no parameter (the spec of the whole API)
  const query = selected.length === allIds.length ? [] : selected;
  const spec = useOpenApi(query, selected.length > 0);
  const text = useMemo(
    () => (spec.data ? JSON.stringify(spec.data, null, 2) : ""),
    [spec.data],
  );

  useEffect(() => {
    document.title = i18n.title;
  }, []);

  const toggle = (id: string) =>
    setExcluded((ex) =>
      ex.includes(id) ? ex.filter((x) => x !== id) : [...ex, id],
    );

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([text], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "openapi.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = () =>
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast.success(i18n.copied))
      .catch(() => toast.error(i18n.copyError));

  const nbPaths = Object.keys(
    (spec.data?.paths as Record<string, unknown>) || {},
  ).length;
  const docs = docsUrl();

  return (
    <div className="evo-designer evo-openapi">
      <h1 className="page-title">{i18n.title}</h1>
      <p className="evo-openapi-intro">{i18n.intro}</p>

      <div className="evo-openapi-objects">
        <div className="evo-openapi-all">
          <b>{i18n.objects}</b>
          <button type="button" onClick={() => setExcluded([])}>
            {i18n.all}
          </button>
          <button type="button" onClick={() => setExcluded(allIds)}>
            {i18n.none}
          </button>
        </div>
        {groups.map((g) => (
          <fieldset key={g.world}>
            <legend>
              <label>
                <GroupCheckbox
                  ids={g.items.map((m) => m.id)}
                  excluded={excluded}
                  onChange={setExcluded}
                />
                {g.world ? capitalize(g.world) : i18n.other}
              </label>
            </legend>
            {g.items.map((m) => (
              <label key={m.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(m.id)}
                  onChange={() => toggle(m.id)}
                />
                {m.icon && <img src={pixPath + m.icon} alt="" />}
                {m.text}
              </label>
            ))}
          </fieldset>
        ))}
      </div>

      {selected.length === 0 ? (
        <Alert type="info" message={i18n.noObjects} />
      ) : spec.error ? (
        <Alert type="danger" message={spec.error.message} />
      ) : (
        <>
          <div className="evo-openapi-bar">
            <span>
              {i18n.summary
                .replace("{0}", String(selected.length))
                .replace("{1}", String(nbPaths))}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!text}
              onClick={download}
            >
              {i18n.download}
            </button>
            <button
              type="button"
              className="btn btn-default"
              disabled={!text}
              onClick={copy}
            >
              {i18n.copy}
            </button>
            {docs && (
              <a href={docs} target="_blank" rel="noopener noreferrer">
                {i18n.docs} ↗
              </a>
            )}
          </div>
          {spec.isLoading ? (
            <Spinner />
          ) : (
            <Suspense fallback={<Spinner />}>
              <CodeEditor
                value={text}
                onChange={() => {}}
                readOnly
                ariaLabel={i18n.title}
                minHeight="400px"
              />
            </Suspense>
          )}
        </>
      )}
    </div>
  );
};

export default OpenApi;
