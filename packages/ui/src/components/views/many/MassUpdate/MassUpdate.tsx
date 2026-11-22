// Evolutility-UI-React :: /views/many/MassUpdate.tsx

// Mass update view: change one field of all the records matching the
// filters (same filters bar as the List), w/ a transformation or a value.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { i18n_actions, i18n_errors, i18n_massUpdate as i18n } from "i18n/i18n";
import url from "utils/url";
import { capitalize, dateString, pixPath } from "utils/format";
import { getModel } from "utils/moMa";
import {
  massOps,
  opHasValue,
  opValueRequired,
  updatableFields,
  valueKind,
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
import type { Field, LovListItem } from "types/model";
import type { ManyQueryOptions } from "types/api";

import "./MassUpdate.scss";

const MassUpdate = () => {
  const { entity = "" } = useParams<{ entity: string }>();
  const { search } = useLocation();
  const model = getModel(entity);
  const fields = useMemo(() => updatableFields(model?.fields), [model]);
  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );

  const [fieldId, setFieldId] = useState("");
  const [opId, setOpId] = useState<MassOp | "">("");
  const [value, setValue] = useState("");
  const [value2, setValue2] = useState("");
  const [confirm, setConfirm] = useState(false);

  const field: Field | undefined =
    fields.find((f) => f.id === fieldId) || fields[0];
  const ops = useMemo(() => (field ? massOps(field) : []), [field]);
  const op = (ops.find((o) => o === opId) || ops[0]) as MassOp | undefined;

  useEffect(() => {
    document.title = i18n_actions.massUpdate;
  }, []);

  // - number of records to update (same filters as the list)
  const { data, isPending } = useMany(entity, { ...query, pageSize: 1 });
  const count = data && data.entity === entity ? data.fullCount : null;
  // - number of records without the filters
  const { data: allData } = useMany(entity, { pageSize: 1 });
  const total = allData && allData.entity === entity ? allData.fullCount : null;

  // - lists of values missing from the model
  const lovField = field?.type === "lov" && !field.list?.length;
  const lovs = useLOVs(entity, lovField && field ? [field.id] : undefined);
  const list: LovListItem[] = field?.list?.length
    ? field.list
    : (field && lovs.data?.[field.id]) || [];

  const mutation = useMassUpdate(entity, query);

  // - what to do (null until the form is complete)
  const kind = field && op ? valueKind(field, op) : "text";
  const needValue = !!op && opHasValue(op);
  const request: MassUpdateRequest | null =
    field &&
    op &&
    (!opValueRequired(op) || value !== "") &&
    (kind !== "lov" || value !== "")
      ? {
          field: field.id,
          op,
          value: needValue
            ? kind === "bool"
              ? value || "true"
              : value
            : undefined,
          value2: op === "replace" ? value2 : undefined,
        }
      : null;
  const preview = useMassUpdatePreview(
    entity,
    query,
    request || (field ? { field: field.id, op: "" } : null),
  );

  if (!model) {
    return <InvalidRoute entity={entity} />;
  }

  const valid = !!request && count !== 0;

  const reset = (fid: string) => {
    setFieldId(fid);
    setOpId("");
    setValue("");
    setValue2("");
  };

  const valueInput = () => {
    if (!field || !op || !needValue) return null;
    if (kind === "bool") {
      return (
        <select
          className="form-control"
          aria-label={i18n.value}
          value={value || "true"}
          onChange={(evt) => setValue(evt.target.value)}
        >
          <option value="true">{i18n.yes}</option>
          <option value="false">{i18n.no}</option>
        </select>
      );
    }
    if (kind === "lov") {
      return (
        <select
          className="form-control"
          aria-label={i18n.value}
          value={value}
          onChange={(evt) => setValue(evt.target.value)}
        >
          <option value="" />
          {list.map((li) => (
            <option key={li.id} value={li.id}>
              {li.text}
            </option>
          ))}
        </select>
      );
    }
    const type =
      kind === "date"
        ? "date"
        : kind === "number" || kind === "days"
          ? "number"
          : "text";
    return (
      <input
        className="form-control"
        type={type}
        step={kind === "number" ? "any" : undefined}
        aria-label={i18n.value}
        placeholder={i18n.value}
        value={value}
        onChange={(evt) => setValue(evt.target.value)}
      />
    );
  };

  // - label of the title column
  const titleLabel =
    model.fieldsH?.[model.titleField || ""]?.label || i18n.title;

  // - value of a record as shown in the preview (w/ the type of the field)
  const showValue = (v: unknown, asField = false): string => {
    if (v === null || v === undefined || v === "") return "-";
    if (!asField || !field) return String(v);
    if (field.type === "boolean") return v ? i18n.yes : i18n.no;
    if (field.type === "date") return dateString(v);
    if (field.type === "lov") {
      return list.find((li) => String(li.id) === String(v))?.text || String(v);
    }
    return String(v);
  };

  // - value w/ the icon of its list item (lov fields)
  const renderValue = (v: unknown): ReactNode => {
    const text = showValue(v, true);
    const icon =
      field?.type === "lov" && field.lovIcon
        ? list.find((li) => String(li.id) === String(v))?.icon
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
  const delta = (from: unknown, to: unknown): ReactNode => {
    if (!field || !["integer", "decimal", "money"].includes(field.type)) {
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

  // - records of the preview which will change
  const changing = (preview.data || []).filter(
    (r) => showValue(r.current, true) !== showValue(r.proposed, true),
  ).length;

  // - share of the records, ex: "41" ("<1" if there are some but under 1%)
  const percent = (n: number, all: number) => {
    const p = all ? (n / all) * 100 : 0;
    return n > 0 && p < 1 ? "<1" : String(Math.round(p));
  };

  const records = (n: number) =>
    `${n} ${n === 1 ? model.name : model.namePlural}`;

  // - text describing the change, for the confirmation
  const summary = () => {
    if (!field || !op) return "";
    const shown =
      kind === "lov"
        ? list.find((li) => String(li.id) === value)?.text || value
        : value;
    return [
      `${field.labelShort || field.label}`,
      i18n[op].toLowerCase(),
      needValue ? shown : "",
      op === "replace" ? `→ ${value2}` : "",
    ]
      .filter(Boolean)
      .join(" ");
  };

  const apply = () => {
    if (!request) return;
    mutation.mutate(request, {
      onSuccess: (res) => {
        setConfirm(false);
        toast.success(i18n.done.replace("{0}", records(res.count)));
      },
      onError: (err) => {
        setConfirm(false);
        toast.error(err.message || i18n.failed);
      },
    });
  };

  const title = `${i18n_actions.massUpdate} - ${capitalize(model.namePlural || "")}`;

  return (
    <div className={"evol-many evol-mass-update model_" + entity}>
      <ViewHeader
        entity={entity}
        title={title}
        count={count}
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
          <label>
            {i18n.field}
            <select
              className="form-control"
              value={field?.id}
              onChange={(evt) => reset(evt.target.value)}
            >
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.labelShort || f.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {i18n.operation}
            <select
              className="form-control"
              value={op}
              onChange={(evt) => {
                setOpId(evt.target.value as MassOp);
                setValue("");
                setValue2("");
              }}
            >
              {ops.map((o) => (
                <option key={o} value={o}>
                  {i18n[o]}
                </option>
              ))}
            </select>
          </label>
          {needValue && (
            <div className="evo-mass-value">
              <span>{i18n.value}</span>
              {valueInput()}
            </div>
          )}
          {op === "replace" && (
            <label>
              {i18n.replaceWith}
              <input
                className="form-control"
                type="text"
                placeholder={i18n.replaceWith}
                value={value2}
                onChange={(evt) => setValue2(evt.target.value)}
              />
            </label>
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
        </form>
      )}
      {preview.data && preview.data.length > 0 && (
        <div className="evo-mass-preview" data-testid="massupdate-preview">
          <h2>
            {i18n.preview.replace("{0}", records(preview.data.length))}
            {request &&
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
              {preview.data.map((r) => {
                const same =
                  showValue(r.current, true) === showValue(r.proposed, true);
                return (
                  <tr key={r.id}>
                    <td>{showValue(r.title)}</td>
                    <td className="evo-mass-change">
                      {!request ? null : same ? (
                        <span className="evo-mass-same">
                          {renderValue(r.current)} ({i18n.unchanged})
                        </span>
                      ) : (
                        <>
                          <span className="evo-mass-old">
                            {renderValue(r.current)}
                          </span>
                          <span className="evo-mass-arrow">→</span>
                          <strong className="evo-mass-new">
                            {renderValue(r.proposed)}
                          </strong>
                          {delta(r.current, r.proposed)}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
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
        {i18n.confirm
          .replace("{0}", records(count || 0))
          .replace("{1}", summary())}
      </Modal>
    </div>
  );
};

export default MassUpdate;
