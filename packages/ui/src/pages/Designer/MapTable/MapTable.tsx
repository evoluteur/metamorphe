// @metamorphe/ui :: pages/Designer/MapTable/MapTable.tsx
// Designer page "Map a table": creates a model for a table that is already
// in the database. The server proposes the model (columns → fields, foreign
// keys → lists of values); the user picks the fields, their labels and
// types, checks the changes to the database, and creates the model.
// (c) 2026 Olivier Giulieri

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ApiError } from "dao/api";
import { useDbTables, useSaveModelDef, useTableModel } from "dao/queries";
import { i18n_designer, i18n_import, i18n_mapTable as i18n } from "i18n/i18n";
import { evoPath } from "utils/format";
import Alert from "components/ui/Alert/Alert";
import Panel from "components/ui/Panel/Panel";
import Spinner from "components/ui/Spinner/Spinner";
import type { SaveModelResult, TableModel } from "types/api";
import {
  buildModel,
  configOf,
  problemOf,
  typeOptions,
  type MapConfig,
  type MapField,
} from "./mapTableUtils";

import "pages/Import/Import.scss";
import "../Designer.scss";
import "./MapTable.scss";

const fill = (txt: string, ...values: (string | number)[]) =>
  values.reduce<string>(
    (acc, v, i) => acc.replace("{" + i + "}", String(v)),
    txt,
  );

// - message (and invalid properties) of an error of the API
const errorLines = (err: unknown): string[] => {
  const invalids =
    err instanceof ApiError && Array.isArray(err.invalids)
      ? (err.invalids as { id: string; condition: string }[]).map(
          (i) => `${i.id}: ${i.condition}`,
        )
      : [];
  return [err instanceof Error ? err.message : String(err), ...invalids];
};

const MapTable = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);

  const tables = useDbTables();
  const [table, setTable] = useState<string | null>(null);
  const proposal = useTableModel(table);
  // - changes of the user, w/ the proposal they apply to
  const [edited, setEdited] = useState<{
    source: TableModel;
    data: MapConfig;
  } | null>(null);
  const config: MapConfig | null = proposal.data
    ? edited?.source === proposal.data
      ? edited.data
      : configOf(proposal.data)
    : null;
  const [checked, setChecked] = useState<SaveModelResult | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [created, setCreated] = useState<{
    id: string;
    namePlural: string;
  } | null>(null);
  const saveModel = useSaveModelDef();

  const update = (changes: Partial<MapConfig>) => {
    if (!proposal.data || !config) return;
    setEdited({ source: proposal.data, data: { ...config, ...changes } });
    setChecked(null);
  };
  const updateField = (idx: number, changes: Partial<MapField>) =>
    config &&
    update({
      fields: config.fields.map((f, i) =>
        i === idx ? { ...f, ...changes } : f,
      ),
    });

  const chooseTable = (t: string) => {
    setTable(t || null);
    setEdited(null);
    setChecked(null);
    setErrors(null);
    setCreated(null);
  };

  const problem = config ? problemOf(config) : "";

  const save = (dryRun: boolean) => {
    if (!proposal.data || !config || problem) return;
    setErrors(null);
    saveModel.mutate(
      { model: buildModel(proposal.data, config), isNew: true, dryRun },
      {
        onSuccess: (result) => {
          setChecked(result);
          if (!dryRun) {
            toast.success(fill(i18n.created, result.model.id));
            setCreated({
              id: result.model.id,
              namePlural: config.namePlural,
            });
            tables.refetch();
          }
        },
        onError: (err) => setErrors(errorLines(err)),
      },
    );
  };

  const list = tables.data || [];
  const notMapped = list.filter((t) => !t.models.length);
  const mapped = list.filter((t) => t.models.length);
  const current = list.find((t) => t.table === table);
  const tableLabel = (t: (typeof list)[number]) =>
    t.table +
    (t.type === "view" ? ` (${i18n.view})` : "") +
    (t.models.length ? " — " + fill(i18n.usedBy, t.models.join(", ")) : "");

  // - hint beside the column (list of values: the table it comes from)
  const columnHint = (f: MapField) =>
    f.type === "lov" && f.orig.lovTable
      ? fill(i18n.refers, f.orig.object || f.orig.lovTable)
      : "";

  return (
    <div className="evo-import evo-map-table" data-testid="map-table">
      <div className="evo-page-header">
        <h1 className="page-title">{i18n.title}</h1>
      </div>
      <p className="evo-import-intro">{i18n.intro}</p>

      {tables.isLoading && <Spinner />}
      {tables.error && (
        <Alert
          title={i18n_designer.errors}
          message={(tables.error as Error).message}
        />
      )}
      {tables.data && !list.length && (
        <Alert type="info" message={i18n.noTables} />
      )}

      {list.length > 0 && !created && (
        <div className="evo-import-sheet">
          <label htmlFor="evo-map-table">{i18n.table}</label>
          <div>
            <select
              id="evo-map-table"
              className="form-control"
              value={table || ""}
              onChange={(e) => chooseTable(e.target.value)}
            >
              <option value="">{i18n.choose}</option>
              {notMapped.length > 0 && (
                <optgroup label={i18n.notMapped}>
                  {notMapped.map((t) => (
                    <option key={t.table} value={t.table}>
                      {tableLabel(t)}
                    </option>
                  ))}
                </optgroup>
              )}
              {mapped.length > 0 && (
                <optgroup label={i18n.mapped}>
                  {mapped.map((t) => (
                    <option key={t.table} value={t.table}>
                      {tableLabel(t)}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>
      )}

      {created ? (
        <div className="evo-import-done">
          <Alert type="success" message={fill(i18n.created, created.id)} />
          {checked && checked.warnings.length > 0 && (
            <Alert
              type="warning"
              title={i18n_designer.warnings}
              message={
                <ul>
                  {checked.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              }
            />
          )}
          <div className="evo-import-buttons">
            <Link
              className="btn btn-primary"
              to={`/${evoPath}/${created.id}/list`}
            >
              {fill(i18n.open, created.namePlural)}
            </Link>
            <Link className="btn btn-default" to={`/designer/${created.id}`}>
              {i18n.edit}
            </Link>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => chooseTable("")}
            >
              {i18n.another}
            </button>
          </div>
        </div>
      ) : (
        <>
          {table && proposal.isLoading && <Spinner />}
          {proposal.error && (
            <Alert
              title={i18n_designer.errors}
              message={(proposal.error as Error).message}
            />
          )}

          {proposal.data && config && (
            <>
              {current && current.models.length > 0 && (
                <Alert
                  type="info"
                  message={fill(i18n.alreadyMapped, current.models.join(", "))}
                />
              )}
              {proposal.data.warnings.length > 0 && (
                <Alert
                  type="warning"
                  title={i18n_designer.warnings}
                  message={
                    <ul>
                      {proposal.data.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  }
                />
              )}

              <Panel title={i18n_import.object}>
                <div className="evo-import-object">
                  <label>
                    {i18n_import.id}
                    <input
                      className="form-control"
                      value={config.id}
                      onChange={(e) => update({ id: e.target.value })}
                      aria-invalid={problem === "id"}
                    />
                    <small className={problem === "id" ? "error" : undefined}>
                      {problem === "id"
                        ? i18n_import.idInvalid
                        : i18n.pKey + ": " + proposal.data.model.pKey}
                    </small>
                  </label>
                  <label>
                    {i18n_import.name}
                    <input
                      className="form-control"
                      value={config.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    {i18n_import.namePlural}
                    <input
                      className="form-control"
                      value={config.namePlural}
                      onChange={(e) => update({ namePlural: e.target.value })}
                    />
                  </label>
                  <label>
                    {i18n_import.world}
                    <input
                      className="form-control"
                      value={config.world}
                      onChange={(e) => update({ world: e.target.value })}
                    />
                    <small>{i18n_import.worldHelp}</small>
                  </label>
                </div>
                {problem === "name" && (
                  <small className="error">{i18n_import.nameMissing}</small>
                )}
              </Panel>

              <Panel
                title={i18n_import.fields}
                count={config.fields.filter((f) => f.include).length}
              >
                <div className="evo-import-fields">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>
                          <span className="sr-only">{i18n_import.include}</span>
                        </th>
                        <th>{i18n_import.column}</th>
                        <th>{i18n_import.label}</th>
                        <th>{i18n_import.fieldId}</th>
                        <th>{i18n_import.type}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {config.fields.map((f, idx) => {
                        const bad = problem === "field:" + f.column;
                        const isTitle =
                          f.orig.id === proposal.data.model.titleField;
                        return (
                          <tr
                            key={f.column}
                            className={f.include ? undefined : "off"}
                          >
                            <td>
                              <input
                                type="checkbox"
                                checked={f.include}
                                aria-label={
                                  i18n_import.include + " " + f.column
                                }
                                onChange={(e) =>
                                  updateField(idx, {
                                    include: e.target.checked,
                                  })
                                }
                              />
                            </td>
                            <td className="col-name">
                              {f.column}
                              {isTitle && (
                                <small className="evo-map-hint">
                                  {i18n.titleField}
                                </small>
                              )}
                              {columnHint(f) && (
                                <small className="evo-map-hint">
                                  {columnHint(f)}
                                </small>
                              )}
                            </td>
                            <td>
                              <input
                                className="form-control"
                                value={f.label}
                                disabled={!f.include}
                                aria-label={i18n_import.label}
                                aria-invalid={bad && !f.label.trim()}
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
                                aria-label={i18n_import.fieldId}
                                aria-invalid={bad && !!f.label.trim()}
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
                                aria-label={i18n_import.type}
                                onChange={(e) =>
                                  updateField(idx, { type: e.target.value })
                                }
                              >
                                {typeOptions(f.orig).map((t) => (
                                  <option key={t} value={t}>
                                    {t === "lov" ? i18n_import.lovType : t}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {problem === "fields" && (
                  <small className="error">{i18n.noFields}</small>
                )}
              </Panel>

              {errors && (
                <Alert
                  title={i18n_designer.errors}
                  message={
                    <ul>
                      {errors.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  }
                />
              )}
              {checked && checked.warnings.length > 0 && (
                <Alert
                  type="warning"
                  title={i18n_designer.warnings}
                  message={
                    <ul>
                      {checked.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  }
                />
              )}
              {checked && checked.sql.length > 0 && (
                <div className="evo-designer">
                  <details className="alert alert-info evo-designer-changes">
                    <summary>
                      {fill(i18n_designer.sqlCount, checked.sql.length)}
                    </summary>
                    <pre className="evo-designer-sql">
                      {checked.sql.join("\n")}
                    </pre>
                  </details>
                </div>
              )}

              <div className="evo-import-buttons">
                <button
                  type="button"
                  className="btn btn-default"
                  disabled={!!problem || saveModel.isPending}
                  onClick={() => save(true)}
                >
                  {i18n.check}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!!problem || saveModel.isPending}
                  onClick={() => save(false)}
                >
                  {i18n.create}
                </button>
                {saveModel.isPending && <Spinner />}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default MapTable;
