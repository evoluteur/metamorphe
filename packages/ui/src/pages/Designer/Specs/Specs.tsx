// Evolutility-UI-React :: pages/Designer/Specs/Specs.tsx

// Specifications: documentation of the models and of the database, generated
// from the stored models (tables, columns, types, lists of values, links
// between objects). Links to the OpenAPI spec (the REST API) and to the
// Relationships graph. Printable (or saved as a PDF from the browser).

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { isHiddenWorld } from "components/shell/SideBar/appMenus";
import { useEffect, useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import config from "config";
import { useModelDefs } from "dao/queries";
import { i18n_network, i18n_openapi, i18n_specs as i18n } from "i18n/i18n";
import { capitalize, pixPath } from "utils/format";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import type { ModelDef } from "types/api";
import type { Field, LovListItem } from "types/model";

import "./Specs.scss";

const anchor = (id: string) => "spec-" + id;

// - columns of every table (w/ the options of the config)
const systemColumns = (): [string, string, string][] => [
  ["id", "integer", i18n.colId],
  ...(config.withTimestamp
    ? ([
        ["created_at", "timestamp", i18n.colCreated],
        ["updated_at", "timestamp", i18n.colUpdated],
      ] as [string, string, string][])
    : []),
  ...(config.withWhoIs
    ? ([
        ["created_by", "integer", i18n.colCreatedBy],
        ["updated_by", "integer", i18n.colUpdatedBy],
      ] as [string, string, string][])
    : []),
  ...(config.withVisibility
    ? ([["visibility", "text", i18n.colVisibility]] as [
        string,
        string,
        string,
      ][])
    : []),
];

// - tables shared by all the objects
const sharedTables: [string, string][] = [
  ["evol_model", "sharedModel"],
  ["evol_model_history", "sharedHistory"],
  ["evol_comment", "sharedComment"],
  ["evol_favorite", "sharedFavorite"],
  ["evol_tag", "sharedTag"],
];

const listText = (list: LovListItem[]) =>
  list.length > 8
    ? list
        .slice(0, 8)
        .map((i) => i.text)
        .join(", ") + ` … (${list.length})`
    : list.map((i) => i.text).join(", ");

const Specs = () => {
  const { data, isLoading, error } = useModelDefs();
  // - the objects w/ data (not the Designer ones), by section (world)
  const groups = useMemo(() => {
    const objects = (data || [])
      .filter((m) => !m.dataSource && m.active !== false)
      .sort(
        (a, b) =>
          (Number(a.position) || 0) - (Number(b.position) || 0) ||
          a.id.localeCompare(b.id),
      );
    const byWorld = new Map<string, ModelDef[]>();
    objects.forEach((m) => {
      // - system objects (worlds "core", "social"): w/o a section
      const w = isHiddenWorld(m.world) ? "" : m.world || "";
      byWorld.set(w, [...(byWorld.get(w) || []), m]);
    });
    return [...byWorld.entries()].sort(([a], [b]) => (a ? 0 : 1) - (b ? 0 : 1));
  }, [data]);
  const byId = useMemo(
    () => new Map((data || []).map((m) => [m.id, m])),
    [data],
  );

  useEffect(() => {
    document.title = i18n.title;
  }, []);

  const objectLink = (id: string) => {
    const m = byId.get(id);
    return (
      <a href={"#" + anchor(id)}>
        {m ? m.title || capitalize(m.namePlural) : id}
      </a>
    );
  };

  const fieldDetails = (m: ModelDef, f: Field) => {
    const d: ReactNode[] = [];
    if (f.type === "lov") {
      if (f.object) {
        d.push(<span key="obj">→ {objectLink(f.object)}</span>);
      } else if (f.list?.length) {
        d.push(<span key="list">{listText(f.list)}</span>);
      }
      if (f.lovTable) {
        d.push(
          <span key="lt">
            {i18n.table} <code>{f.lovTable}</code>
          </span>,
        );
      }
    }
    if (f.min != null) d.push(<span key="min">min {f.min}</span>);
    if (f.max != null) d.push(<span key="max">max {f.max}</span>);
    if (f.minLength != null)
      d.push(
        <span key="minl">
          {i18n.minLength} {f.minLength}
        </span>,
      );
    if (f.maxLength != null)
      d.push(
        <span key="maxl">
          {i18n.maxLength} {f.maxLength}
        </span>,
      );
    if (f.regExp)
      d.push(
        <span key="re">
          <code>{f.regExp}</code>
        </span>,
      );
    if ((f as Field & { unique?: boolean }).unique)
      d.push(<span key="u">{i18n.unique}</span>);
    if (f.pii) d.push(<span key="pii">{i18n.pii}</span>);
    if (f.readOnly) d.push(<span key="ro">{i18n.readOnly}</span>);
    if (f.id === m.titleField) d.push(<span key="t">{i18n.titleField}</span>);
    if (f.help)
      d.push(
        <span key="h" className="spec-help">
          {f.help}
        </span>,
      );
    return d;
  };

  const objectSection = (m: ModelDef) => {
    const fields = (m.fields || []) as Field[];
    // - links: lov fields to objects, and the objects w/ lov fields to this one
    const linksTo = fields.filter((f) => f.type === "lov" && f.object);
    const linkedFrom = (data || []).flatMap((o) =>
      ((o.fields || []) as Field[])
        .filter((f) => f.type === "lov" && f.object === m.id && o.id !== m.id)
        .map((f) => ({ o, f })),
    );
    return (
      <section key={m.id} id={anchor(m.id)} className="spec-object">
        <h3>
          {m.icon && <img src={pixPath + m.icon} alt="" />}
          {m.title || capitalize(m.namePlural)}
        </h3>
        <p className="spec-meta">
          {i18n.object} <code>{m.id}</code> · {i18n.table}{" "}
          <code>{m.table || m.id}</code> · {i18n.key}{" "}
          <code>{m.pKey || "id"}</code> · {fields.length} {i18n.fields}
          {m._version ? ` · ${i18n.version} ${m._version}` : ""}
          {m.softDelete ? ` · ${i18n.softDelete}` : ""}
        </p>
        {typeof m.help === "string" && m.help && (
          <p className="spec-help">{m.help}</p>
        )}
        <table className="spec-table">
          <thead>
            <tr>
              <th>{i18n.field}</th>
              <th>{i18n.id}</th>
              <th>{i18n.column}</th>
              <th>{i18n.type}</th>
              <th>{i18n.required}</th>
              <th>{i18n.details}</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((f) => (
              <tr key={f.id}>
                <td>{f.label}</td>
                <td>
                  <code>{f.id}</code>
                </td>
                <td>
                  <code>{f.column || f.id}</code>
                </td>
                <td>
                  {f.type}
                  {f.isArray ? " []" : ""}
                </td>
                <td>{f.required ? "✓" : ""}</td>
                <td className="spec-details">{fieldDetails(m, f)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(linksTo.length > 0 ||
          linkedFrom.length > 0 ||
          (m.collections || []).length > 0) && (
          <ul className="spec-links">
            {linksTo.map((f) => (
              <li key={"to" + f.id}>
                {i18n.linksTo} {objectLink(f.object!)} ({f.label})
              </li>
            ))}
            {linkedFrom.map(({ o, f }) => (
              <li key={"from" + o.id + f.id}>
                {i18n.linkedFrom} {objectLink(o.id)} ({f.label})
              </li>
            ))}
            {(m.collections || []).map((c) => (
              <li key={"c" + c.id}>
                {i18n.collection} {c.title || c.id}:{" "}
                {c.object ? objectLink(c.object) : <code>{c.id}</code>}
                {c.column && (
                  <>
                    {" "}
                    (<code>{c.column}</code>)
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  };

  return (
    <div className="evo-designer evo-specs">
      <h1 className="page-title">{i18n.title}</h1>
      <p className="evo-specs-intro">{i18n.intro}</p>
      <div className="evo-specs-links noprint">
        <Link to="/designer/openapi">{i18n_openapi.title}</Link>
        <Link to="/designer/network">{i18n_network.page}</Link>
        <button type="button" onClick={() => window.print()}>
          {i18n.print}
        </button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : error ? (
        <Alert type="danger" message={error.message} />
      ) : (
        <>
          <nav className="evo-specs-toc" aria-label={i18n.contents}>
            {groups.map(([world, objects]) => (
              <div key={world}>
                <b>{world ? capitalize(world) : i18n.other}</b>
                {objects.map((m) => (
                  <a key={m.id} href={"#" + anchor(m.id)}>
                    {m.title || capitalize(m.namePlural)}
                  </a>
                ))}
              </div>
            ))}
          </nav>

          <section className="spec-db">
            <h2>{i18n.database}</h2>
            <h4>{i18n.systemColumns}</h4>
            <table className="spec-table">
              <tbody>
                {systemColumns().map(([c, t, d]) => (
                  <tr key={c}>
                    <td>
                      <code>{c}</code>
                    </td>
                    <td>{t}</td>
                    <td>{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h4>{i18n.sharedTables}</h4>
            <table className="spec-table">
              <tbody>
                {sharedTables.map(([t, k]) => (
                  <tr key={t}>
                    <td>
                      <code>{t}</code>
                    </td>
                    <td>{i18n[k]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {groups.map(([world, objects]) => (
            <div key={world} className="spec-world">
              <h2>{world ? capitalize(world) : i18n.other}</h2>
              {objects.map(objectSection)}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default Specs;
