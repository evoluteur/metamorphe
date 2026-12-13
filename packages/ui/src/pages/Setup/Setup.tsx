// @metamorphe/ui :: pages/Setup/Setup.tsx
// Setup page: creates apps from the library of app templates (Tasks,
// Contacts, Music...). For each app picked, the server creates its objects
// (models) and tables, and adds sample data (if asked).
// (c) 2026 Olivier Giulieri

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import classnames from "classnames";
import { toast } from "react-toastify";
import { useTemplates, useInstallTemplates } from "dao/queries";
import { i18n_designer, i18n_setup as i18n } from "i18n/i18n";
import { evoPath, pixPath } from "utils/format";
import { getModel } from "utils/moMa";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import type { TemplateReport } from "types/api";
import {
  byCategory,
  copiesToSend,
  extraObjects,
  fill,
  groupState,
  isPartly,
  missingNames,
  missingParam,
  paramsToSend,
  reportLines,
  toggleGroup,
  type AppCopy,
} from "./setupUtils";

import "./Setup.scss";

const Setup = () => {
  useEffect(() => {
    document.title = i18n.title;
  }, []);

  const templates = useTemplates();
  const install = useInstallTemplates();
  const [picked, setPicked] = useState<string[]>([]);
  const [sampleData, setSampleData] = useState(true);
  // - apps installed again, or under another name (by template id)
  const [copies, setCopies] = useState<Record<string, AppCopy>>({});
  const setCopy = (id: string, c: AppCopy) =>
    setCopies((cs) => ({ ...cs, [id]: c }));
  // - values asked by apps (ex: GitHub user name), by template id
  const [params, setParams] = useState<Record<string, Record<string, string>>>(
    {},
  );
  const setParam = (id: string, pid: string, v: string) =>
    setParams((ps) => ({ ...ps, [id]: { ...ps[id], [pid]: v } }));
  const [reports, setReports] = useState<TemplateReport[] | null>(null);

  const list = templates.data || [];
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleSection = (ids: string[]) =>
    setPicked((p) => toggleGroup(ids, p));
  const extra = extraObjects(picked, list);
  const missingName = missingNames(picked, list, copies);
  const missing = missingParam(picked, list, params);

  const create = () => {
    if (!picked.length) return;
    install.mutate(
      {
        ids: picked,
        sampleData,
        copies: copiesToSend(picked, copies),
        params: paramsToSend(picked, params),
      },
      {
        onSuccess: (r) => {
          setReports(r);
          setPicked([]);
          setCopies({});
          setParams({});
          const nbErrors = reportLines(r).filter(
            (l) => l.type === "danger",
          ).length;
          if (!nbErrors) toast.success(i18n.done);
        },
      },
    );
  };

  const title = (id: string) => getModel(id)?.title || id;

  return (
    <div className="evo-setup" data-testid="setup">
      <div className="evo-page-header">
        <h1 className="page-title">{i18n.title}</h1>
      </div>
      <p className="evo-setup-intro">{i18n.intro}</p>

      {templates.isLoading && <Spinner />}
      {templates.error && (
        <Alert
          title={i18n_designer.errors}
          message={(templates.error as Error).message}
        />
      )}
      {install.error && (
        <Alert
          title={i18n_designer.errors}
          message={(install.error as Error).message}
        />
      )}
      {templates.data && !list.length && (
        <Alert type="info" message={i18n.empty} />
      )}

      {reports && (
        <div className="evo-setup-done" data-testid="setup-done">
          <ul>
            {reportLines(reports).map((l) => (
              <li key={l.model} className={"evo-setup-" + l.type}>
                {l.type === "danger" ? (
                  fill(i18n.failed, l.model, l.error || "")
                ) : l.type === "info" ? (
                  fill(i18n.exists, title(l.model))
                ) : (
                  <>
                    {l.rows
                      ? fill(i18n.withRows, title(l.model), l.rows)
                      : fill(i18n.created, title(l.model))}{" "}
                    {getModel(l.model) && (
                      <Link
                        to={`/${evoPath}/${l.model}/${getModel(l.model)?.defaultViewMany || "list"}`}
                      >
                        {i18n.open}
                      </Link>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {byCategory(list).map((g) => {
        const ids = g.items.map((bp) => bp.id);
        const state = groupState(ids, picked);
        const label = g.category || i18n.all;
        return (
          <section key={g.category} className="evo-setup-category">
            <h3>
              <label className="evo-setup-group">
                <input
                  type="checkbox"
                  checked={state === "all"}
                  ref={(el) => {
                    if (el) el.indeterminate = state === "some";
                  }}
                  disabled={install.isPending}
                  onChange={() => toggleSection(ids)}
                  aria-label={label}
                  data-testid={"group-" + (g.category || "all")}
                />
                {label}
              </label>
            </h3>
            <div className="evo-setup-cards">
              {g.items.map((bp) => {
                const on = picked.includes(bp.id);
                const partly = isPartly(bp);
                const copy = copies[bp.id] || { name: "", newTables: true };
                const again = bp.installed || partly;
                return (
                  <div
                    key={bp.id}
                    className={classnames("evo-setup-card", {
                      picked: on,
                      installed: bp.installed,
                    })}
                    data-testid={"template-" + bp.id}
                  >
                    <label className="evo-setup-pick">
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={install.isPending}
                        onChange={() => toggle(bp.id)}
                        aria-label={bp.name}
                      />
                      {bp.icon && (
                        <img
                          className="evo-setup-icon"
                          src={pixPath + bp.icon}
                          alt=""
                        />
                      )}
                      <div className="evo-setup-body">
                        <div className="evo-setup-name">
                          {bp.name}
                          {again && (
                            <span className="evo-setup-badge">
                              {bp.installed ? i18n.installed : i18n.partly}
                            </span>
                          )}
                        </div>
                        <div className="evo-setup-desc">{bp.description}</div>
                        <div className="evo-setup-meta">
                          {i18n.objects}:{" "}
                          {bp.models.map((m) => m.title).join(", ")}
                          {bp.sampleRows > 0 && (
                            <> · {fill(i18n.rows, bp.sampleRows)}</>
                          )}
                          {bp.dataNote && <> · {bp.dataNote}</>}
                        </div>
                      </div>
                    </label>
                    {on && (
                      <div className="evo-setup-options">
                        {(bp.params || []).map((p) => (
                          <label key={p.id}>
                            {p.label}
                            <input
                              type="text"
                              className="form-control"
                              value={params[bp.id]?.[p.id] || ""}
                              placeholder={p.placeholder}
                              disabled={install.isPending}
                              onChange={(e) =>
                                setParam(bp.id, p.id, e.target.value)
                              }
                              data-testid={`param-${bp.id}-${p.id}`}
                            />
                          </label>
                        ))}
                        <label>
                          {again ? i18n.newName : i18n.appName}
                          <input
                            type="text"
                            className="form-control"
                            value={copy.name}
                            placeholder={again ? "" : bp.name}
                            disabled={install.isPending}
                            onChange={(e) =>
                              setCopy(bp.id, { ...copy, name: e.target.value })
                            }
                            data-testid={"app-name-" + bp.id}
                          />
                        </label>
                        {again && (
                          <div className="evo-setup-tables">
                            <label>
                              <input
                                type="radio"
                                name={"tables-" + bp.id}
                                checked={copy.newTables}
                                onChange={() =>
                                  setCopy(bp.id, { ...copy, newTables: true })
                                }
                              />
                              {i18n.newTables}
                            </label>
                            <label>
                              <input
                                type="radio"
                                name={"tables-" + bp.id}
                                checked={!copy.newTables}
                                onChange={() =>
                                  setCopy(bp.id, { ...copy, newTables: false })
                                }
                              />
                              {i18n.sameTables}
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {list.length > 0 && (
        <div className="evo-setup-footer">
          <label className="evo-setup-sample">
            <input
              type="checkbox"
              checked={sampleData}
              disabled={install.isPending}
              onChange={(e) => setSampleData(e.target.checked)}
            />
            {i18n.sampleData}
          </label>
          {missing && (
            <span className="evo-setup-extra">
              {fill(i18n.paramNeeded, missing.label, missing.app)}
            </span>
          )}
          {missingName && (
            <span className="evo-setup-extra">
              {fill(i18n.nameNeeded, missingName)}
            </span>
          )}
          {extra.length > 0 && (
            <span className="evo-setup-extra">
              {fill(i18n.needs, extra.join(", "))}
            </span>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={
              !picked.length || !!missingName || !!missing || install.isPending
            }
            onClick={create}
            data-testid="setup-create"
          >
            {install.isPending
              ? i18n.creating
              : picked.length > 1
                ? fill(i18n.create, picked.length)
                : picked.length
                  ? i18n.createOne
                  : i18n.title}
          </button>
          {install.isPending && <Spinner />}
        </div>
      )}
    </div>
  );
};

export default Setup;
