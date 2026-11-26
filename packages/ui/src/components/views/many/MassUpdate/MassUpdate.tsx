// Evolutility-UI-React :: /views/many/MassUpdate.tsx

// Mass update view: change one or several fields of all the records matching
// the filters (same filters bar as the List), w/ a transformation or a value
// for each field. The first records are previewed w/ the new values.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { i18n_actions, i18n_errors, i18n_massUpdate as i18n } from "i18n/i18n";
import url from "utils/url";
import { capitalize, dateString, pixPath } from "utils/format";
import { getModel } from "utils/moMa";
import {
  massOps,
  toRequest,
  updatableFields,
  valueKind,
  type ChangeState,
  type MassOp,
} from "utils/massUpdate";
import {
  useLOVs,
  useMany,
  useMassUpdate,
  useMassUpdatePreview,
} from "dao/queries";
import type { MassUpdateRequest } from "dao/dao";
import Alert from "components/ui/Alert/Alert";
import Modal from "components/ui/Modal/Modal";
import Spinner from "components/ui/Spinner/Spinner";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import InvalidRoute from "components/views/comfort/Overview/InvalidRoute";
import FiltersBar from "../shared/FiltersBar/FiltersBar";
import ChangeRow from "./ChangeRow";
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./MassUpdate.scss";

const newChange = (key: number): ChangeState => ({
  key,
  fieldId: "",
  opId: "",
  value: "",
  value2: "",
});

const MassUpdate = () => {
  const { entity = "" } = useParams<{ entity: string }>();
  const { search } = useLocation();
  const model = getModel(entity);
  const fields = useMemo(() => updatableFields(model?.fields), [model]);
  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );

  const nextKey = useRef(2);
  const [rows, setRows] = useState<ChangeState[]>([newChange(1)]);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    document.title = i18n_actions.massUpdate;
  }, []);

  // - number of records to update (same filters as the list)
  const { data, isPending } = useMany(entity, { ...query, pageSize: 1 });
  const count = data && data.entity === entity ? data.fullCount : null;
  // - number of records without the filters
  const { data: allData } = useMany(entity, { pageSize: 1 });
  const total = allData && allData.entity === entity ? allData.fullCount : null;

  // - the changes w/ their field and operation (defaults: first field not
  //   used by another change, first operation of the field)
  const changes = useMemo(() => {
    const used = new Set<string>();
    const out: {
      state: ChangeState;
      field: Field;
      op: MassOp;
      request: MassUpdateRequest | null;
    }[] = [];
    rows.forEach((state) => {
      const field =
        fields.find((f) => f.id === state.fieldId && !used.has(f.id)) ||
        fields.find((f) => !used.has(f.id));
      if (!field) return;
      used.add(field.id);
      const ops = massOps(field);
      const op = (ops.find((o) => o === state.opId) || ops[0]) as MassOp;
      out.push({
        state,
        field,
        op,
        request: toRequest(field, op, state.value, state.value2),
      });
    });
    return out;
  }, [rows, fields]);
  const usedIds = changes.map((c) => c.field.id);
  const complete = changes.length > 0 && changes.every((c) => !!c.request);

  // - lists of values missing from the model
  const lovIds = changes
    .filter((c) => c.field.type === "lov" && !c.field.list?.length)
    .map((c) => c.field.id);
  const lovs = useLOVs(entity, lovIds.length ? lovIds : undefined);
  const getList = (f: Field): LovListItem[] =>
    f.list?.length ? f.list : lovs.data?.[f.id] || [];

  const mutation = useMassUpdate(entity, query);
  const preview = useMassUpdatePreview(
    entity,
    query,
    changes.map((c) => c.request || { field: c.field.id, op: "" }),
  );

  if (!model) {
    return <InvalidRoute entity={entity} />;
  }

  const valid = complete && count !== 0;

  const patchRow = (key: number, patch: Partial<ChangeState>) =>
    setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const addRow = () => setRows([...rows, newChange(nextKey.current++)]);
  const removeRow = (key: number) => setRows(rows.filter((r) => r.key !== key));

  // - label of the title column
  const titleLabel =
    model.fieldsH?.[model.titleField || ""]?.label || i18n.title;

  // - value of a record as shown in the preview (w/ the type of the field)
  const showValue = (v: unknown, f?: Field): string => {
    if (v === null || v === undefined || v === "") return "-";
    if (!f) return String(v);
    if (f.type === "boolean") return v ? i18n.yes : i18n.no;
    if (f.type === "date") return dateString(v);
    if (f.type === "lov") {
      return (
        getList(f).find((li) => String(li.id) === String(v))?.text || String(v)
      );
    }
    return String(v);
  };

  // - value w/ the icon of its list item (lov fields)
  const renderValue = (v: unknown, f: Field): ReactNode => {
    const text = showValue(v, f);
    const icon =
      f.type === "lov" && f.lovIcon
        ? getList(f).find((li) => String(li.id) === String(v))?.icon
        : null;
    return icon ? (
      <>
        <img src={pixPath + icon} className="lov-icon" alt="" />
        {text}
      </>
    ) : (
      text
    );
  };

  // - difference between two numbers, ex: (+2)
  const delta = (f: Field, from: unknown, to: unknown): ReactNode => {
    if (!["integer", "decimal", "money"].includes(f.type)) {
      return null;
    }
    const d = Number(to) - Number(from);
    return Number.isFinite(d) && d !== 0 ? (
      <span className="evo-mass-delta">
        ({d > 0 ? "+" : ""}
        {Math.round(d * 1e6) / 1e6})
      </span>
    ) : null;
  };

  const isChanged = (f: Field, v?: { current: unknown; proposed: unknown }) =>
    !!v && showValue(v.current, f) !== showValue(v.proposed, f);

  // - records of the preview which will change
  const changing = (preview.data || []).filter((r) =>
    changes.some((c, i) => c.request && isChanged(c.field, r.values[i])),
  ).length;

  // - share of the records, ex: "41" ("<1" if there are some but under 1%)
  const percent = (n: number, all: number) => {
    const p = all ? (n / all) * 100 : 0;
    return n > 0 && p < 1 ? "<1" : String(Math.round(p));
  };

  const records = (n: number) =>
    `${n} ${n === 1 ? model.name : model.namePlural}`;

  // - text describing the changes, for the confirmation
  const summary = (): string[] =>
    changes.map((c) => {
      const shown =
        c.field.type === "lov"
          ? getList(c.field).find((li) => String(li.id) === c.state.value)
              ?.text || c.state.value
          : c.state.value;
      // - text values in quotes, ex: Last name: add before "a_"
      const q = (v: string) =>
        valueKind(c.field, c.op) === "text" ? `"${v}"` : v;
      return `${c.field.labelShort || c.field.label}: ${[
        i18n[c.op].toLowerCase(),
        c.request?.value !== undefined ? q(shown) : "",
        c.op === "replace" ? `→ ${q(c.state.value2)}` : "",
      ]
        .filter(Boolean)
        .join(" ")}`;
    });

  const apply = () => {
    if (!complete) return;
    mutation.mutate(
      changes.map((c) => c.request as MassUpdateRequest),
      {
        onSuccess: (res) => {
          setConfirm(false);
          toast.success(i18n.done.replace("{0}", records(res.count)));
        },
        onError: (err) => {
          setConfirm(false);
          toast.error(err.message || i18n.failed);
        },
      },
    );
  };

  const title = `${i18n_actions.massUpdate} - ${capitalize(model.namePlural || "")}`;

  // - one line of the "Change" column of the preview
  const previewChange = (
    c: (typeof changes)[number],
    v?: { current: unknown; proposed: unknown },
  ) => {
    if (!c.request || !v) return null;
    const label =
      changes.length > 1 ? (
        <b className="evo-mass-field">{c.field.labelShort || c.field.label}:</b>
      ) : null;
    return (
      <div key={c.field.id}>
        {label}
        {isChanged(c.field, v) ? (
          <>
            <span className="evo-mass-old">
              {renderValue(v.current, c.field)}
            </span>
            <span className="evo-mass-arrow">→</span>
            <strong className="evo-mass-new">
              {renderValue(v.proposed, c.field)}
            </strong>
            {delta(c.field, v.current, v.proposed)}
          </>
        ) : (
          <span className="evo-mass-same">
            {renderValue(v.current, c.field)} ({i18n.unchanged})
          </span>
        )}
      </div>
    );
  };

  return (
    <div className={"evol-many evol-mass-update model_" + entity}>
      <ViewHeader
        entity={entity}
        title={title}
        count={
          // - filtered: matching / all ("8 / 19"), as in the List
          count !== null && total !== null && count !== total
            ? `${count} / ${total}`
            : count
        }
        view="massupdate"
        params={search}
      />
      <FiltersBar
        key={entity}
        entity={entity}
        model={model}
        view="massupdate"
        query={query}
      />
      {!fields.length ? (
        <Alert title={i18n_errors.error} message={i18n.noFields} />
      ) : (
        <form
          className="evo-mass-form"
          data-testid="massupdate"
          onSubmit={(evt) => {
            evt.preventDefault();
            if (valid) setConfirm(true);
          }}
        >
          <div className="evo-mass-rows">
            {changes.map((c) => (
              <ChangeRow
                key={c.state.key}
                fields={fields.filter(
                  (f) => f.id === c.field.id || !usedIds.includes(f.id),
                )}
                field={c.field}
                op={c.op}
                value={c.state.value}
                value2={c.state.value2}
                list={getList(c.field)}
                onField={(fieldId) =>
                  patchRow(c.state.key, {
                    fieldId,
                    opId: "",
                    value: "",
                    value2: "",
                  })
                }
                onOp={(opId) =>
                  patchRow(c.state.key, { opId, value: "", value2: "" })
                }
                onValue={(value) => patchRow(c.state.key, { value })}
                onValue2={(value2) => patchRow(c.state.key, { value2 })}
                onRemove={
                  changes.length > 1 ? () => removeRow(c.state.key) : undefined
                }
              />
            ))}
          </div>
          <div className="evo-mass-foot">
            {usedIds.length < fields.length && (
              <button
                type="button"
                className="btn btn-default"
                onClick={addRow}
              >
                + {i18n.addField}
              </button>
            )}
            <div className="evo-mass-go">
              <span className="evo-mass-count">
                {isPending || count === null ? (
                  <Spinner />
                ) : count ? (
                  i18n.matching
                    .replace("{0}", String(count))
                    .replace("{1}", String(Math.max(total ?? count, count)))
                    .replace("{2}", model.namePlural || "")
                    .replace("{3}", percent(count, total ?? count))
                ) : (
                  i18n.none
                )}
              </span>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!valid || mutation.isPending}
              >
                {i18n.apply.replace("{0}", count ? records(count) : "")}
              </button>
            </div>
          </div>
        </form>
      )}
      {preview.data && preview.data.length > 0 && (
        <div className="evo-mass-preview" data-testid="massupdate-preview">
          <h2>
            {i18n.preview.replace("{0}", records(preview.data.length))}
            {complete &&
              ` - ${i18n.willChange.replace("{0}", String(changing))}`}
          </h2>
          <table className="table table-hover">
            <thead>
              <tr>
                <th>{titleLabel}</th>
                <th>{i18n.change}</th>
              </tr>
            </thead>
            <tbody>
              {preview.data.map((r) => (
                <tr key={r.id}>
                  <td>{showValue(r.title)}</td>
                  <td className="evo-mass-change">
                    {changes.map((c, i) => previewChange(c, r.values[i]))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal
        isOpen={confirm}
        onClose={() => setConfirm(false)}
        title={i18n.confirmTitle}
        width={460}
        footer={
          <>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => setConfirm(false)}
            >
              {i18n_actions.cancel}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={apply}
              disabled={mutation.isPending}
            >
              {i18n_actions.ok}
            </button>
          </>
        }
      >
        <p>{i18n.confirm.replace("{0}", records(count || 0))}</p>
        <ul className="evo-mass-summary">
          {summary().map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{i18n.confirmWarn}</p>
      </Modal>
    </div>
  );
};

export default MassUpdate;
