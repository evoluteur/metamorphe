// Evolutility-UI-React :: pages/Designer/OpenApi/OpenApi.tsx

// OpenAPI spec of the REST API, generated (by the API) from the models:
// choose the objects, see the spec, copy or download it (openapi.json).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import config from "config";
import { i18n_openapi as i18n } from "i18n/i18n";
import { useOpenApi } from "dao/queries";
import { useModelsVersion } from "utils/moMa";
import { getDemosMenuByWorld } from "components/shell/SideBar/appMenus";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import ModelsPicker from "../shared/ModelsPicker";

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

      <ModelsPicker
        groups={groups.map((g) => ({
          world: g.world,
          items: g.items.map((m) => ({ id: m.id, text: m.text, icon: m.icon })),
        }))}
        excluded={excluded}
        onChange={setExcluded}
        labels={i18n}
      />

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
