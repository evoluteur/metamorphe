// Evolutility-UI-React :: pages/Import/Import.tsx
// Import a CSV or JSON file: creates an object (model + table) from its
// columns (JSON: the keys of its records) and adds its rows as records
// (admin role). The format is detected from the file (name or content).
// w/ source "sheet": the same from a link (Google Sheet, CSV or JSON), read
// by the server; "Keep in sync" saves the link in the model (model.source)
// to refresh the records later ("Fetch from ...").
// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo, useState, type DragEvent } from "react";
import { Link } from "react-router-dom";
import {
  useAddLovValues,
  useInsertRecords,
  useSaveModelDef,
  useUrlData,
} from "dao/queries";
import { ApiError } from "dao/api";
import { i18n_import as i18n } from "i18n/i18n";
import appConfig from "config";
import { evoPath } from "utils/format";
import { modelsArray, useModelsVersion } from "utils/moMa";
import { dropEmptyColumns, parseCsv, type CsvData } from "utils/csv";
import { isJsonFile, jsonDelimiter, parseJsonRecords } from "utils/jsonData";
import { parseSheetUrl } from "utils/googleSheet";
import {
  buildModel,
  buildRecords,
  lovFieldValues,
  lovValues,
  type LovIds,
  checkConfig,
  sourceColumns,
  importFieldTypes,
  inferConfig,
  type ImportConfig,
  type ImportField,
} from "utils/csvImport";
import Alert from "components/ui/Alert/Alert";
import Panel from "components/ui/Panel/Panel";
import type { InsertRecordsResult } from "dao/queries";

import "./Import.scss";

const fill = (txt: string, ...values: (string | number)[]) =>
  values.reduce<string>((t, v, i) => t.replace(`{${i}}`, String(v)), txt);

const delimiterName = (d: string) =>
  d === "\t" ? "tab" : d === "," ? "comma" : d === ";" ? "semicolon" : d;

interface Loaded {
  fileName: string;
  csv: CsvData;
  /** Read from a link (Google Sheet, CSV or JSON) */
  url?: string;
  /** Name of the source (ex: "Google Sheet") */
  label?: string;
}

const isHttpUrl = (u: string) => {
  try {
    return /^https?:$/.test(new URL(u.trim()).protocol);
  } catch {
    return false;
  }
};

// - name of the object from the link: "Sheet", or the file name (ex: wines.csv)
const urlFileName = (u: string) =>
  parseSheetUrl(u)
    ? "sheet"
    : decodeURIComponent(new URL(u.trim()).pathname.split("/").pop() || "") ||
      "import";

export interface ImportProps {
  /** Where the data comes from: a file (CSV or JSON) or a link (Google
   *  Sheet, CSV or JSON) */
  source?: "file" | "sheet";
}

const Import = ({ source = "file" }: ImportProps) => {
  const isSheet = source === "sheet";
  const title = isSheet ? i18n.sheetTitle : i18n.title;
  useModelsVersion();
  const urlData = useUrlData();
  const [sheetUrl, setSheetUrl] = useState("");
  // - link: keep the records in sync w/ it (model.source)
  const [sync, setSync] = useState(true);
  const saveModel = useSaveModelDef();
  const insertRecords = useInsertRecords();
  const addLovValues = useAddLovValues();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  // - config edited by the user, kept w/ the file it was guessed from
  const [edited, setEdited] = useState<{
    source: Loaded;
    config: ImportConfig;
  } | null>(null);
  const [phase, setPhase] = useState<"edit" | "running" | "done">("edit");
  const [progress, setProgress] = useState(0);
  const [saveError, setSaveError] = useState<string[] | null>(null);
  const [result, setResult] = useState<InsertRecordsResult | null>(null);

  useEffect(() => {
    document.title = title;
  }, [title]);

  const config = useMemo(
    () =>
      loaded
        ? edited?.source === loaded
          ? edited.config
          : inferConfig(loaded.csv, loaded.fileName)
        : null,
    [loaded, edited],
  );
  const problems = useMemo(
    () =>
      config
        ? checkConfig(
            config,
            modelsArray.map((m) => m.id),
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, modelsArray.length],
  );
  const problemOn = (on: string) => problems.find((p) => p.on === on);
  const keepInSync = isSheet && sync && !!loaded?.url;
  // - records are matched by their title when refreshed (see buildModel)
  const included = config?.fields.filter((f) => f.include) || [];
  const titleField = included.find((f) => f.type === "text") || included[0];

  const update = (patch: Partial<ImportConfig>) =>
    loaded &&
    config &&
    setEdited({ source: loaded, config: { ...config, ...patch } });
  const updateField = (idx: number, patch: Partial<ImportField>) =>
    config &&
    update({
      fields: config.fields.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });

  const startLoad = () => {
    setFileError(null);
    setResult(null);
    setPhase("edit");
    setSaveError(null);
  };

  // - rows of the text (CSV or JSON), checked
  const loadText = (
    text: string,
    fileName: string,
    json: boolean,
    from?: { url: string; label: string },
  ) => {
    try {
      const csv = dropEmptyColumns(
        json ? parseJsonRecords(text) : parseCsv(text),
      );
      if (csv.headers.length === 0 || csv.rows.length === 0) {
        setFileError(i18n.empty);
        setLoaded(null);
      } else if (csv.rows.length > appConfig.importMaxRows) {
        setFileError(
          fill(i18n.tooMany, csv.rows.length, appConfig.importMaxRows),
        );
        setLoaded(null);
      } else {
        setLoaded({ fileName, csv, ...from });
      }
    } catch {
      setFileError(i18n.readError);
      setLoaded(null);
    }
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    startLoad();
    try {
      const text = await file.text();
      loadText(text, file.name, isJsonFile(file.name, text));
    } catch {
      setFileError(i18n.readError);
      setLoaded(null);
    }
  };

  const readSheet = () => {
    const url = sheetUrl.trim();
    if (!isHttpUrl(url)) {
      setFileError(i18n.sheetInvalid);
      setLoaded(null);
      return;
    }
    startLoad();
    urlData.mutate(url, {
      onSuccess: (d) =>
        loadText(d.text, urlFileName(url), d.format === "json", {
          url,
          label: d.label,
        }),
      onError: (err) => {
        setFileError(err.message || i18n.sheetError);
        setLoaded(null);
      },
    });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    readFile(e.dataTransfer.files?.[0]);
  };

  const onImport = async () => {
    if (!loaded || !config || problems.length > 0) return;
    setSaveError(null);
    setProgress(0);
    setPhase("running");
    let lovIds: LovIds = {};
    try {
      // - the model: the server creates the table (and the empty tables of
      //   the lov fields)
      const model = buildModel(config);
      if (keepInSync && loaded.url) {
        model.source = {
          fetch: "url",
          params: { url: loaded.url },
          label: loaded.label || "URL",
          columns: sourceColumns(loaded.csv, config),
        };
      }
      await saveModel.mutateAsync({ model, isNew: true });
      // - the values of the lov fields: added to their tables, w/ their ids
      lovIds = await addLovValues.mutateAsync({
        entity: config.id,
        values: lovFieldValues(loaded.csv, config),
      });
    } catch (err) {
      const invalids =
        err instanceof ApiError && Array.isArray(err.invalids)
          ? (err.invalids as { id: string; condition: string }[]).map(
              (i) => `${i.id}: ${i.condition}`,
            )
          : [];
      setSaveError([
        err instanceof Error ? err.message : i18n.saveError,
        ...invalids,
      ]);
      setPhase("edit");
      return;
    }
    const res = await insertRecords.mutateAsync({
      entity: config.id,
      records: buildRecords(loaded.csv, config, lovIds),
      onProgress: setProgress,
    });
    setResult(res);
    setPhase("done");
  };

  const reset = () => {
    setLoaded(null);
    setEdited(null);
    setResult(null);
    setPhase("edit");
  };

  const nbRows = loaded?.csv.rows.length || 0;
  const examples = (f: ImportField) => {
    // - lov: the values of the dropdown
    if (f.type === "lov" && loaded) {
      const list = lovValues(loaded.csv, f.column);
      return (
        fill(i18n.lovValues, list.length) +
        ": " +
        list.slice(0, 6).join(" · ") +
        (list.length > 6 ? " …" : "")
      );
    }
    return (loaded?.csv.rows || [])
      .map((r) => r[f.column])
      .filter((v) => v !== "")
      .slice(0, 3)
      .join(" · ");
  };

  return (
    <div className="evo-import" data-testid="import">
      <div className="evo-page-header">
        <h1 className="page-title">{title}</h1>
      </div>
      <p className="evo-import-intro">
        {fill(isSheet ? i18n.sheetIntro : i18n.intro, appConfig.importMaxRows)}
      </p>

      {phase === "done" && result && config ? (
        <div className="evo-import-done">
          <Alert
            type={result.errors.length ? "warning" : "success"}
            message={
              <>
                {fill(i18n.done, result.inserted, nbRows)}
                {keepInSync && <> {fill(i18n.syncDone, loaded?.label || "")}</>}
                {result.errors.length > 0 && (
                  <>
                    {" "}
                    {fill(
                      i18n.failed,
                      result.errors.length,
                      result.errors
                        .slice(0, 10)
                        .map((e) => e.row + 1)
                        .join(", "),
                    )}
                    <ul>
                      {result.errors.slice(0, 5).map((e) => (
                        <li key={e.row}>
                          {e.row + 1}: {e.message}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            }
          />
          <div className="evo-import-buttons">
            <Link
              className="btn btn-primary"
              to={`/${evoPath}/${config.id}/list`}
            >
              {fill(i18n.open, config.namePlural)}
            </Link>
            <button type="button" className="btn btn-default" onClick={reset}>
              {isSheet ? i18n.sheetAnother : i18n.another}
            </button>
          </div>
        </div>
      ) : (
        <>
          {isSheet ? (
            <form
              className="evo-import-sheet"
              onSubmit={(e) => {
                e.preventDefault();
                readSheet();
              }}
            >
              <label htmlFor="evo-sheet-url">{i18n.sheetUrl}</label>
              <div>
                <input
                  id="evo-sheet-url"
                  className="form-control"
                  type="url"
                  value={sheetUrl}
                  placeholder="https://docs.google.com/spreadsheets/d/... or https://.../data.csv"
                  disabled={phase === "running"}
                  onChange={(e) => setSheetUrl(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    !sheetUrl.trim() || phase === "running" || urlData.isPending
                  }
                >
                  {urlData.isPending ? i18n.sheetLoading : i18n.sheetLoad}
                </button>
              </div>
              <small>{i18n.sheetHelp}</small>
            </form>
          ) : (
            <label
              className={"evo-import-drop" + (dragging ? " dragging" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <input
                type="file"
                accept=".csv,.tsv,.txt,.json,.json5,text/csv,text/plain,application/json"
                disabled={phase === "running"}
                onChange={(e) => {
                  readFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <strong>{loaded ? loaded.fileName : i18n.chooseFile}</strong>
              <span>{!loaded && i18n.dropHint}</span>
            </label>
          )}
          {fileError && <Alert type="danger" message={fileError} />}

          {loaded && config && (
            <>
              <p className="evo-import-summary">
                {loaded.csv.delimiter === jsonDelimiter
                  ? fill(i18n.summaryJson, nbRows, loaded.csv.headers.length)
                  : fill(
                      i18n.summary,
                      nbRows,
                      loaded.csv.headers.length,
                      delimiterName(loaded.csv.delimiter),
                    )}
              </p>
              <Panel title={i18n.object}>
                <div className="evo-import-object">
                  <label>
                    {i18n.id}
                    <input
                      className="form-control"
                      value={config.id}
                      onChange={(e) => update({ id: e.target.value })}
                      aria-invalid={!!problemOn("id")}
                    />
                    <small className={problemOn("id") ? "error" : undefined}>
                      {problemOn("id")?.message === "exists"
                        ? i18n.idExists
                        : problemOn("id")
                          ? i18n.idInvalid
                          : i18n.idHelp}
                    </small>
                  </label>
                  <label>
                    {i18n.name}
                    <input
                      className="form-control"
                      value={config.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    {i18n.namePlural}
                    <input
                      className="form-control"
                      value={config.namePlural}
                      onChange={(e) => update({ namePlural: e.target.value })}
                    />
                  </label>
                  <label>
                    {i18n.world}
                    <input
                      className="form-control"
                      value={config.world}
                      onChange={(e) => update({ world: e.target.value })}
                    />
                    <small>{i18n.worldHelp}</small>
                  </label>
                </div>
                {problemOn("name") && (
                  <small className="error">{i18n.nameMissing}</small>
                )}
              </Panel>

              <Panel title={i18n.fields} count={config.fields.length}>
                <div className="evo-import-fields">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{i18n.include}</th>
                        <th>{i18n.column}</th>
                        <th>{i18n.label}</th>
                        <th>{i18n.fieldId}</th>
                        <th>{i18n.type}</th>
                        <th>{i18n.examples}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {config.fields.map((f, idx) => {
                        const pb = f.include ? problemOn(f.id) : undefined;
                        return (
                          <tr
                            key={f.column}
                            className={f.include ? undefined : "off"}
                          >
                            <td>
                              <input
                                type="checkbox"
                                checked={f.include}
                                aria-label={i18n.include + " " + f.label}
                                onChange={(e) =>
                                  updateField(idx, {
                                    include: e.target.checked,
                                  })
                                }
                              />
                            </td>
                            <td className="col-name">
                              {loaded.csv.headers[f.column]}
                            </td>
                            <td>
                              <input
                                className="form-control"
                                value={f.label}
                                disabled={!f.include}
                                aria-label={i18n.label}
                                onChange={(e) =>
                                  updateField(idx, { label: e.target.value })
                                }
                              />
                            </td>
                            <td>
                              <input
                                className="form-control"
                                value={f.id}
                                disabled={!f.include}
                                aria-label={i18n.fieldId}
                                aria-invalid={!!pb}
                                title={
                                  pb
                                    ? pb.message === "unique"
                                      ? i18n.idDuplicate
                                      : i18n.idInvalid
                                    : undefined
                                }
                                onChange={(e) =>
                                  updateField(idx, { id: e.target.value })
                                }
                              />
                            </td>
                            <td>
                              <select
                                className="form-control"
                                value={f.type}
                                disabled={!f.include}
                                aria-label={i18n.type}
                                onChange={(e) =>
                                  updateField(idx, {
                                    type: e.target.value as ImportField["type"],
                                  })
                                }
                              >
                                {importFieldTypes.map((t) => (
                                  <option key={t} value={t}>
                                    {t === "lov" ? i18n.lovType : t}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="col-examples">{examples(f)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {problemOn("fields") && (
                  <small className="error">{i18n.noFields}</small>
                )}
              </Panel>

              {saveError && (
                <Alert
                  title={i18n.saveError}
                  message={
                    <ul>
                      {saveError.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  }
                />
              )}
              {isSheet && loaded.url && (
                <div className="evo-import-sync">
                  <label>
                    <input
                      type="checkbox"
                      checked={sync}
                      disabled={phase === "running"}
                      onChange={(e) => setSync(e.target.checked)}
                    />{" "}
                    {fill(i18n.sync, loaded.label || "")}
                  </label>
                  {sync && titleField && (
                    <small>
                      {fill(
                        i18n.syncHelp,
                        loaded.label || "",
                        titleField.label,
                      )}
                    </small>
                  )}
                </div>
              )}
              <div className="evo-import-buttons">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={problems.length > 0 || phase === "running"}
                  onClick={onImport}
                >
                  {fill(i18n.doImport, nbRows)}
                </button>
                {phase === "running" && (
                  <span className="evo-import-progress" role="status">
                    <progress value={progress} max={nbRows} />
                    {fill(i18n.importing, progress, nbRows)}
                  </span>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Import;
