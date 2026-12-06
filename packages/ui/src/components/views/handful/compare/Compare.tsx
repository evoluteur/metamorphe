// Evolutility-UI-React :: /views/handful/compare/Compare.tsx

// Compare view: a few records side by side (url "compare?ids=1,2,3"), a
// column per record and a row per field (and the favorite of the user, and
// the number of records of each collection, ex: the tracks of a playlist).
// The fields w/ different values are highlighted, and can be the only ones
// shown. A click on a field sorts the records by it, on a record opens it
// in a side panel. Short lists of values
// show all their values (the one of the record in bold). Below the table, a
// graph of the records for a number field picked in a dropdown.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import classnames from "classnames";
import config from "config";
import { getModel } from "utils/moMa";
import { fieldIsArray, fieldTypes as ft } from "utils/dico";
import { capitalize, evoPath, pixPath } from "utils/format";
import { compareIds } from "utils/compare";
import { useLOVs, useSome } from "dao/queries";
import {
  i18n_actions,
  i18n_comments,
  i18n_compare as i18n,
  i18n_favorites,
} from "i18n/i18n";
import Badge from "components/ui/Badge/Badge";
import FieldValue from "components/Field/browse/FieldValue";
import RowFavorite from "components/views/many/shared/RowFavorite/RowFavorite";
import Icon from "components/ui/Icon/Icon";
import Drawer from "components/ui/Drawer/Drawer";
import One from "components/views/one/One";
import Spinner from "components/ui/Spinner/Spinner";
import Alert from "components/ui/Alert/Alert";
import CompareChart, { isChartNumber } from "./CompareChart";
import type { Field, LovListItem, RecordData } from "types/model";

import "./Compare.scss";

// - lists of values w/ this many values or less: all shown
const choicesMax = 8;
// - id of the row of the favorites, and of the comments (their number)
const favoriteId = "_favorite";
const commentsId = "_comment_count";

// - id of a value (a lov: { id, name }, or the id itself)
const idOf = (v: unknown): string =>
  v !== null && typeof v === "object"
    ? String((v as { id?: unknown }).id ?? "")
    : String(v ?? "");

// - value to compare (lov: its id, arrays and objects: their JSON)
const valueKey = (v: unknown): string => {
  if (v === null || v === undefined || v === "" || v === false) return "";
  if (Array.isArray(v)) return JSON.stringify(v.map(valueKey));
  if (typeof v === "object") {
    const o = v as { id?: unknown };
    return o.id !== undefined ? String(o.id) : JSON.stringify(v);
  }
  return String(v);
};

// - value to sort by (numbers as numbers, lov: its name)
const sortValue = (f: Field | null, v: unknown): number | string => {
  if (v === null || v === undefined || v === "") return "";
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "number") return v;
  if (f && (f.type === ft.int || f.type === ft.dec || f.type === ft.money)) {
    return Number(v);
  }
  if (typeof v === "object") {
    const o = v as { name?: unknown; id?: unknown };
    return String(o.name ?? o.id ?? "").toLowerCase();
  }
  return String(v).toLowerCase();
};

// - fields compared (no JSON: too long to compare side by side)
const comparable = (f: Field) => f.type !== ft.json;

const Compare = () => {
  const { entity = "" } = useParams();
  const [searchParams] = useSearchParams();
  const ids = compareIds(
    searchParams.get("ids") ||
      (searchParams.get("id") || "").replace(/^in\./, ""),
  );
  const model = getModel(entity);
  const [diffOnly, setDiffOnly] = useState(false);
  const [sort, setSort] = useState<{ id: string; dir: "asc" | "desc" } | null>(
    null,
  );
  // - "Back": to the page before (a list, a collection), else to the list
  //   of these records
  const location = useLocation();
  const navigate = useNavigate();
  const canGoBack = location.key !== "default";
  // - record shown in the side panel
  const [openId, setOpenId] = useState<string | null>(null);

  // - the records w/ all their fields (as in Browse), in one request
  const {
    data,
    isLoading: loading,
    error,
    refetch,
  } = useSome(model ? entity : "", ids.length > 1 ? ids : []);
  // - lists of values not in the model (from the API)
  const { data: lovs } = useLOVs(entity, model?._lovNoList);
  const listOf = (f: Field): LovListItem[] =>
    (f.list as LovListItem[] | undefined) || lovs?.[f.id] || [];

  // - favorites: when the API tells them (logged-in users)
  const withFavorite = !!data?.some((d) => d._favorite !== undefined);

  // - rows: the fields w/ a value in a record at least (and the favorite),
  //   flagged when the values are not all the same
  const rows = useMemo(() => {
    const recs = data || [];
    const flag = (
      id: string,
      label: string,
      f: Field | null,
      count = false,
    ) => {
      const keys = recs.map((d) => valueKey(d[id]));
      return {
        id,
        label,
        f,
        count,
        empty: keys.every((k) => k === ""),
        diff: new Set(keys).size > 1,
      };
    };
    return [
      ...(withFavorite
        ? [{ ...flag(favoriteId, i18n_favorites.favorite, null), empty: false }]
        : []),
      ...(model?.fields || [])
        .filter(comparable)
        .map((f) => flag(f.id, f.labelShort || f.label || f.id, f))
        .filter((r) => !r.empty),
      // - number of records of each collection (from the API)
      ...(model?.collections || [])
        .filter((c) => recs.some((d) => d["_count_" + c.id] !== undefined))
        .map((c) => flag("_count_" + c.id, c.title || c.id, null, true)),
      // - number of comments (a click opens the record and its comments)
      ...(config.withComments && recs.some((d) => d[commentsId] !== undefined)
        ? [flag(commentsId, i18n_comments.title, null, true)]
        : []),
    ];
  }, [model, data, withFavorite]);
  const shown = diffOnly ? rows.filter((r) => r.diff) : rows;
  const nbDiff = rows.filter((r) => r.diff).length;

  // - records sorted by the field clicked (asc, desc, then as in the url)
  const records = useMemo(() => {
    const recs = data || [];
    if (!sort) return recs;
    const f = model?.fieldsH?.[sort.id] || null;
    const sign = sort.dir === "asc" ? 1 : -1;
    return [...recs].sort((a, b) => {
      const va = sortValue(f, a[sort.id]);
      const vb = sortValue(f, b[sort.id]);
      // - empty values last
      if (va === "" || vb === "") return va === vb ? 0 : va === "" ? 1 : -1;
      return (va < vb ? -1 : va > vb ? 1 : 0) * sign;
    });
  }, [data, sort, model]);
  const onSort = (id: string) =>
    setSort((s) =>
      s?.id === id
        ? s.dir === "asc"
          ? { id, dir: "desc" }
          : null
        : { id, dir: "asc" },
    );

  // - "Compare {namePlural}" (ex: "Compare playlists")
  const title = model
    ? i18n.title.replace("{0}", model.namePlural || model.title || "")
    : "";
  const titleField =
    model?.fieldsH?.[model.titleField || ""] || model?.fields[0] || null;
  // - name of a record (its title, as text) for the graph
  const titleOf = useCallback(
    (d: RecordData): string => {
      const v = titleField ? d[titleField.id] : null;
      if (v && typeof v === "object") {
        return String((v as { name?: unknown }).name ?? "");
      }
      return v === null || v === undefined ? "" : String(v);
    },
    [titleField],
  );
  // - what the graph can show: the number fields w/ a value, the counts
  const chartOptions = rows
    .filter((r) => !r.empty && (r.count || (r.f && isChartNumber(r.f))))
    .map((r) => ({ id: r.id, label: r.label }));
  const icon = model?.icon && (
    <img className="e-icon" src={pixPath + model.icon} alt="" />
  );

  // - a value: all the values of a short list (the one of the record in
  //   bold), else as in the List view
  const cell = (f: Field, d: RecordData): ReactNode => {
    const list =
      f.type === ft.lov && !fieldIsArray(f) && !f.object ? listOf(f) : [];
    if (list.length > 1 && list.length <= choicesMax) {
      const picked = idOf(d[f.id]);
      return (
        <ul className="evo-compare-choices">
          {list.map((li) => (
            <li
              key={li.id}
              className={classnames({ picked: String(li.id) === picked })}
            >
              {f.lovIcon && li.icon && (
                <img className="lov-icon" src={pixPath + li.icon} alt="" />
              )}
              {li.text}
            </li>
          ))}
        </ul>
      );
    }
    return <FieldValue fieldDef={f} value={d[f.id]} compact />;
  };

  let body;
  if (!model) {
    body = <Alert type="danger" message={i18n.noModel} />;
  } else if (ids.length < 2) {
    body = <Alert type="info" message={i18n.pickRecords} />;
  } else if (loading) {
    body = <Spinner />;
  } else if (error) {
    body = <Alert type="danger" message={(error as Error).message} />;
  } else {
    body = (
      <>
        <div className="evo-compare-bar">
          <span className="evo-compare-count">
            {i18n.nbDiff.replace("{0}", String(nbDiff))}
          </span>
          <label>
            <input
              type="checkbox"
              checked={diffOnly}
              onChange={() => setDiffOnly(!diffOnly)}
            />
            {i18n.diffOnly}
          </label>
        </div>
        <div className="evo-compare-scroll">
          <table className="table evo-compare">
            <thead>
              <tr>
                <th />
                {records.map((d) => (
                  <th key={String(d.id)} scope="col">
                    <button
                      type="button"
                      className="evo-compare-open"
                      onClick={() => setOpenId(String(d.id))}
                    >
                      {icon}
                      {titleField && d[titleField.id] ? (
                        <FieldValue
                          fieldDef={titleField}
                          value={d[titleField.id]}
                        />
                      ) : (
                        `(${d.id})`
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map(({ id, label, f, count, diff }) => {
                return (
                  <tr key={id} className={classnames({ "evo-diff": diff })}>
                    <th
                      scope="row"
                      aria-sort={
                        sort?.id === id
                          ? sort.dir === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        className="evo-compare-sort"
                        title={i18n.sortBy.replace("{0}", label)}
                        onClick={() => onSort(id)}
                      >
                        {label}
                        {sort?.id === id && (
                          <Icon
                            theme="none"
                            name={sort.dir === "desc" ? "down" : "up"}
                          />
                        )}
                      </button>
                    </th>
                    {records.map((d) => (
                      <td
                        key={String(d.id)}
                        className={classnames({
                          "align-right":
                            count ||
                            (!!f &&
                              (f.type === ft.int ||
                                f.type === ft.dec ||
                                f.type === ft.money)),
                        })}
                      >
                        {f ? (
                          cell(f, d)
                        ) : count ? (
                          id === commentsId && Number(d[id]) > 0 ? (
                            <button
                              type="button"
                              className="evo-compare-open"
                              onClick={() => setOpenId(String(d.id))}
                            >
                              {Number(d[id])}
                            </button>
                          ) : (
                            Number(d[id]) || 0
                          )
                        ) : (
                          <RowFavorite
                            entity={entity}
                            id={d.id!}
                            value={!!d._favorite}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
              {!shown.length && (
                <tr>
                  <td colSpan={records.length + 1}>{i18n.noDiff}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <CompareChart
          options={chartOptions}
          records={records}
          titleOf={titleOf}
          onOpen={setOpenId}
        />
      </>
    );
  }

  return (
    <div className="evol-many evo-compare-view" data-entity={entity}>
      <Link
        className="evo-compare-back"
        to={`../${entity}/list?ids=${ids.join(",")}`}
        onClick={(evt) => {
          if (canGoBack) {
            evt.preventDefault();
            navigate(-1);
          }
        }}
      >
        <Icon name="arrow-left" theme="none" />
        {i18n.back}
      </Link>
      <div className="evo-page-header">
        <h1 className="page-title">
          <span className="title-txt">{title}</span>
          {!!records.length && <Badge text={records.length} />}
        </h1>
      </div>
      {body}
      <Drawer
        isOpen={!!openId}
        onClose={() => setOpenId(null)}
        title={capitalize(model?.name || "")}
        link={
          openId
            ? {
                to: `/${evoPath}/${entity}/browse/${openId}`,
                label: i18n_actions.openPage.replace("{0}", model?.name || ""),
              }
            : null
        }
      >
        {openId && (
          <One
            key={entity + openId}
            entity={entity}
            id={openId}
            view="browse"
            onCancel={() => setOpenId(null)}
            onSaved={() => refetch()}
          />
        )}
      </Drawer>
    </div>
  );
};

export default Compare;
