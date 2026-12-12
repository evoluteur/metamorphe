/* eslint-disable react-hooks/exhaustive-deps */
// #region ---------------- Imports ----------------
import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactElement,
} from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { i18n_actions, i18n_msg, i18n_errors } from "i18n/i18n";
import { useComments, useOne, useLOVs, useSaveOne } from "dao/queries";
import config from "config";
import { capitalize, toRecordId } from "utils/format";
import { getModel } from "utils/moMa";
import { logActivity } from "utils/activity";
import { useSession } from "utils/session";
import { diffData } from "utils/validation";
import { valuesToRecord } from "dao/mapping";
import type { PrefillState } from "utils/chatUi";
import Edit from "./Edit/Edit";
import Browse from "./Browse/Browse";
import CustomViewOne from "components/views/custom/CustomViewOne";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import Timestamps from "./shared/Timestamps/Timestamps";
import Visibility from "./shared/Visibility/Visibility";
import Tags from "./shared/Tags/Tags";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import type {
  LovValue,
  Model,
  RecordData,
  Visibility as VisibilityValue,
} from "types/model";
import type { LovsResult } from "types/api";

import "./One.scss";
// #endregion

// #region ---------------- Helpers ----------------
const { withActivity, withVisibility } = config;

const getDefaultData = (model: Model | null | undefined): RecordData => {
  const defaultData: RecordData = {};
  model?.fields.forEach((f) => {
    if (f.defaultValue != null) {
      defaultData[f.id] = f.defaultValue;
    }
    if (f.type === "lov" && defaultData[f.id] == null) {
      defaultData[f.id] = "";
    }
  });
  // - new records are private (only the owner and admins see them)
  if (withVisibility && model && !model.dataSource) {
    defaultData.visibility = "private";
  }
  return defaultData;
};

const recordTitle = (
  m: Model | null | undefined,
  data: RecordData | null | undefined,
  isNew: boolean,
): string => {
  if (m) {
    if (isNew) {
      return `New ${m.name || "item"}`;
    }
    if (data?.id) {
      if (m.titleFunction) {
        return m.titleFunction(Object.assign({}, data));
      }
      const v = m.titleField ? data[m.titleField] : null;
      // - lov fields values are objects { id, name }
      const t = v && typeof v === "object" ? (v as LovValue).name : v;
      return (t as string) || capitalize(m.name);
    }
    return m.title || "";
  }
  return "Model not found";
};

const addModelLOVs = (model: Model, lovs: LovsResult): void => {
  // - Add missing lov field lists to model
  model._lovNoList?.forEach((fid) => {
    const f = model.fieldsH[fid];
    f.list = lovs[fid];
  });
  delete model._lovNoList;
};

// #endregion

export interface OneProps {
  /** Record shown in a side panel (default: from the url) */
  entity?: string;
  id?: string;
  /** View in a side panel (default: edit) */
  view?: "browse" | "edit";
  /** Called after the record is saved (side panel) */
  onSaved?: () => void;
  /** Called by the Cancel button (side panel) */
  onCancel?: () => void;
  /** Values filled in (by the chat), by field id as sent to the API.
   *  Routed views get them from the location state (PrefillState) */
  prefill?: RecordData;
}

const One = ({
  entity: entityProp,
  id: idProp,
  view: viewProp = "edit",
  onSaved,
  onCancel,
  prefill: prefillProp,
}: OneProps = {}) => {
  const embedded = !!entityProp;
  // - record being edited, kept w/ the record it was initialized from,
  //   so that it is reset as soon as the data changes (load, save, new record)
  //   or values filled in by the chat (prefillKey)
  const [edited, setEdited] = useState<{
    source: RecordData | null;
    prefillKey: number;
    data: RecordData;
  } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{
    entity: string;
    view: string;
    id: string;
    // - custom view ("/{entity}/v/{viewId}/{id}")
    viewId: string;
  }>();
  const entity = entityProp ?? params.entity;
  const id = idProp ?? params.id;
  const viewId = embedded ? undefined : params.viewId;
  const view = embedded ? viewProp : viewId ? "custom" : params.view;
  const model = getModel(entity);
  const isNew = id === "0";
  const recordId = id && !isNew ? toRecordId(id) : 0;

  // - lists of values missing from the model (for dropdowns)
  const lovsQuery = useLOVs(entity as string, model?._lovNoList);
  const oneQuery = useOne(entity as string, recordId);

  const isLoading = oneQuery.isLoading || lovsQuery.isLoading;
  const error = oneQuery.error || lovsQuery.error;
  const defaultData = useMemo(() => getDefaultData(model), [entity, model]);
  const data = isNew ? defaultData : oneQuery.data || null;
  const saveOne = useSaveOne(entity as string);
  const comments = useComments(
    entity as string,
    recordId,
    config.withComments && !isNew && !model?.dataSource,
  ).data;

  // - values filled in by the chat: over the record, as unsaved changes
  const routedPrefill = embedded
    ? null
    : (location.state as PrefillState | null);
  const prefill = embedded ? prefillProp : routedPrefill?.prefill;
  const prefillKey = routedPrefill?.prefillKey ?? 0;
  const prefilled = useMemo(
    () =>
      data && prefill
        ? { ...data, ...valuesToRecord(model?.fields, prefill, lovsQuery.data) }
        : data,
    [data, prefill, model, lovsQuery.data],
  );

  const userData =
    edited?.source === data && edited.prefillKey === prefillKey
      ? edited.data
      : prefilled;
  const setUserData = (newData: RecordData) =>
    setEdited({ source: data, prefillKey, data: newData });

  // - Edit and custom views: the record w/ the changes not saved yet
  const viewData = view === "edit" || view === "custom" ? userData : data;
  // - only the owner (or admins) can change who can see the record
  const session = useSession();
  const canChangeVisibility =
    isNew ||
    session.role === "admin" ||
    (!!data?.created_by && data.created_by === session.user?.id);
  const showVisibility =
    withVisibility && !isLoading && !error && !!viewData?.visibility;
  const title =
    (error || isLoading) && !isNew
      ? capitalize(model?.name)
      : recordTitle(model, viewData, isNew);

  useEffect(() => {
    if (!embedded) window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!embedded) document.title = title || "";
  }, [title]);

  // - add the lists of values to the model (once loaded)
  useEffect(() => {
    if (model && lovsQuery.data) {
      addModelLOVs(model, lovsQuery.data);
    }
  }, [model, lovsQuery.data]);

  // - track the last viewed records
  useEffect(() => {
    if (withActivity && !embedded && !isNew && data && model?.titleField) {
      logActivity(
        entity as string,
        id as string,
        recordTitle(model, data, false),
        "read",
      );
    }
  }, [entity, id, data]);

  const onFieldChange = useCallback(
    (fid: string, value: unknown) => {
      const newData: RecordData = structuredClone(userData || {});
      const v = value as any;
      if (v?.name && (v.name as ReactElement)?.type === "span") {
        const children = v.name.props.children;
        newData[fid] = {
          id: v.id,
          name: children[1],
          icon: children[0]?.props?.id,
        };
      } else {
        newData[fid] = value;
      }
      setUserData(newData);
    },
    [userData],
  );

  // - several fields at once (custom views)
  const onValuesChange = useCallback(
    (values: RecordData) =>
      setUserData({ ...structuredClone(userData || {}), ...values }),
    [userData],
  );
  // - drop the changes not saved (Cancel of the custom views)
  const onReset = useCallback(() => setEdited(null), []);

  const onSave = useCallback(() => {
    if (!model) {
      return;
    }
    let delta = diffData(model, data, userData);
    // - visibility: a system field, not in the model
    if (withVisibility && userData?.visibility !== data?.visibility) {
      delta = { ...(delta || {}), visibility: userData?.visibility };
    }
    if (!delta) {
      toast.info(i18n_msg.noUpdate);
      return;
    }
    saveOne.mutate(
      {
        id: recordId || null,
        data: recordId ? delta : userData || {},
      },
      {
        onSuccess: (savedData) => {
          toast.success(
            recordId
              ? i18n_actions.updated.replace("{0}", capitalize(model.name))
              : i18n_actions.added.replace("{0}", model.name),
          );
          if (embedded) {
            onSaved?.();
          } else if (!recordId) {
            navigate(`../${entity}/edit/${savedData?.id}`);
          } else if (prefill) {
            // - saved: the values of the chat are no longer needed
            navigate(location.pathname + location.search, {
              replace: true,
              state: null,
            });
          }
        },
        onError: (err) => {
          toast.error(err.message);
        },
      },
    );
  }, [entity, recordId, navigate, data, userData, model, saveOne, prefill]);

  const body = () => {
    if (isLoading) {
      return <Spinner />;
    }
    if (error) {
      return <Alert title={i18n_errors.serverError} message={error.message} />;
    }
    if (!model) {
      return null;
    }
    if (viewId) {
      return (
        <CustomViewOne
          viewId={viewId}
          model={model}
          record={data || {}}
          data={viewData || {}}
          onValuesChange={onValuesChange}
          onSave={onSave}
          onReset={onReset}
          saving={saveOne.isPending}
        />
      );
    }
    return view === "edit" ? (
      <Edit
        entity={entity as string}
        model={model}
        data={viewData || {}}
        onFieldChange={onFieldChange}
        onSave={onSave}
        id={embedded ? id : undefined}
        onCancel={embedded ? onCancel : undefined}
      />
    ) : (
      <Browse
        entity={entity as string}
        model={model}
        data={viewData || {}}
        id={embedded ? id : undefined}
        onClose={embedded ? onCancel : undefined}
      />
    );
  };

  return (
    <div className={`evol-one model_${entity}`}>
      {embedded ? (
        // - new record: the panel title already says it
        !isNew && <h2 className="evo-one-embedded-title">{title}</h2>
      ) : (
        <ViewHeader
          id={id}
          entity={entity as string}
          title={title}
          comments={comments?.length}
          view={view}
          favorite={!isNew && !!id && !model?.dataSource}
        />
      )}
      <div className="evo-one-meta">
        {!isNew && !isLoading && !error && data && (
          <Timestamps
            created={data.created_at}
            updated={data.updated_at}
            createdBy={data.created_by_txt}
            updatedBy={data.updated_by_txt}
          />
        )}
        {!isNew && !isLoading && !error && data && !model?.dataSource && (
          <Tags entity={entity as string} id={recordId} />
        )}
        {showVisibility && (
          <Visibility
            value={viewData?.visibility as VisibilityValue}
            editable={view === "edit"}
            canChange={canChangeVisibility}
            onChange={(v) => onFieldChange("visibility", v)}
          />
        )}
      </div>
      {body()}
    </div>
  );
};

export default One;
