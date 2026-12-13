/*
  @metamorphe/ui :: dao/dao.ts

  Access to data via the Metamorphe REST API.
  End-points are described in "src/dao/openapi.json".

  All functions return the data ready for the views, or throw an ApiError.
  They are consumed through the TanStack Query hooks in "src/dao/queries.ts".
*/

import { getPageSize } from "utils/pageSize";
import { i18n_errors } from "i18n/i18n";
import { getModel } from "utils/moMa";
import { fieldIsNumber } from "utils/dico";
import { numFieldValue } from "utils/format";
import {
  ApiError,
  apiUrl,
  apiGet,
  apiPost,
  apiPatch,
  apiPut,
  apiDelete,
} from "./api";
import {
  recordToRest,
  restToChart,
  restToRecord,
  restToRecords,
  restToStats,
} from "./mapping";
import type {
  ChartDatum,
  Collection,
  LovListItem,
  RecordData,
  Visibility,
} from "types/model";
import type { JSONSchema7 } from "json-schema";
import type {
  AuthUser,
  MyProfile,
  Role,
  Session,
  UserInfo,
  UserSaveResult,
  ModelDef,
  ModelVersion,
  RecordComment,
  EntityTag,
  ChatMessage,
  ChatRequest,
  SaveModelResult,
  LovOption,
  LovsResult,
  ManyQueryOptions,
  ManyResult,
  RecordId,
  StatsData,
  ObjectCounts,
  DbTable,
  TableModel,
  TemplateInfo,
  TemplateReport,
} from "types/api";

const modelOrThrow = (entity: string) => {
  const model = getModel(entity);
  if (!model) {
    throw new ApiError(`Model not found: "${entity}".`, 404);
  }
  return model;
};

//#region  ----- Many ----------------------------

// - get a page of records (filtered, searched, and sorted)
export async function getMany(
  entity: string,
  options?: ManyQueryOptions,
  signal?: AbortSignal,
): Promise<ManyResult> {
  const model = modelOrThrow(entity);
  // - { rows, total, totalAll } (totalAll only w/ filters or search)
  const page = await apiGet<{
    rows: RecordData[];
    total: number;
    totalAll?: number;
  }>(entity, {
    params: {
      ...options,
      // - the page size of the user (Preferences), by default
      pageSize: options?.pageSize || getPageSize(),
    },
    signal,
  });
  const rows = page?.rows || [];
  return {
    entity,
    rows: restToRecords(model.fields, rows),
    count: rows.length,
    fullCount: Number(page?.total) || 0,
    ...(page?.totalAll !== undefined
      ? { totalAll: Number(page.totalAll) }
      : {}),
  };
}

// - all the records of an object, w/ all their fields, as stored (no
// - pages, up to jsonSize records on the server)
export const getAllRecords = async (entity: string): Promise<RecordData[]> =>
  (await apiGet<RecordData[]>(entity, { params: { format: "json" } })) || [];

// - the first records of an object, as stored (preview of an export)
export const getRecordsSample = async (
  entity: string,
  n: number,
  signal?: AbortSignal,
): Promise<RecordData[]> =>
  (
    await apiGet<{ rows: RecordData[] }>(entity, {
      params: { pageSize: n },
      signal,
    })
  )?.rows || [];

// - url to download all records as a CSV file
export const getManyCSVUrl = (
  entity: string,
  options?: ManyQueryOptions,
): string => apiUrl(entity, { ...options, format: "csv" });

// - downloads the records as a CSV or JSON file, w/ the filters, search and
// - sort of the list (all the pages). Sends the session cookie (login).
export async function downloadMany(
  entity: string,
  options?: ManyQueryOptions,
  format: "csv" | "json" = "csv",
): Promise<void> {
  const model = modelOrThrow(entity);
  const query = { ...options };
  delete query.page;
  delete query.pageSize;
  const response = await fetch(apiUrl(entity, { ...query, format }), {
    credentials: "include",
  });
  if (!response.ok) {
    throw new ApiError(
      `${response.status} ${response.statusText}.`,
      response.status,
    );
  }
  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download =
    (model.namePlural || entity).replace(/[^\w-]+/g, "_") + "." + format;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
//#endregion

//#region  ----- One ----------------------------

// - get a single record by id (w/ its sub-collections)
export async function getOne(
  entity: string,
  id: RecordId,
  signal?: AbortSignal,
): Promise<RecordData> {
  const model = modelOrThrow(entity);
  const row = await apiGet<RecordData | null>(`${entity}/${id}`, { signal });
  if (!row) {
    throw new ApiError(i18n_errors.badId.replace("{0}", String(id)), 404);
  }
  const record = restToRecord(model.fields, row);
  // - the API nests sub-collections in "collections", the views expect them
  //   at the root of the record (one property per collection id)
  const collections = record.collections as
    Record<string, RecordData[]> | undefined;
  if (collections) {
    delete record.collections;
    model.collections?.forEach((collec: Collection) => {
      record[collec.id] = restToRecords(collec.fields, collections[collec.id]);
    });
  }
  return record;
}

// - several records by id, w/ all their fields (w/o their sub-collections),
//   in the order of the ids (ex: the Compare view). One request.
export async function getSome(
  entity: string,
  ids: RecordId[],
  signal?: AbortSignal,
): Promise<RecordData[]> {
  const model = modelOrThrow(entity);
  if (!ids.length) return [];
  const rows = await apiGet<RecordData[] | null>(
    `${entity}/details?ids=${ids.map(encodeURIComponent).join(",")}`,
    { signal },
  );
  return restToRecords(model.fields, rows || []);
}

// - get one sub-collection of a record (details for master)
export async function getCollec(
  entity: string,
  collecId: string,
  id: RecordId,
  signal?: AbortSignal,
): Promise<RecordData[]> {
  const model = modelOrThrow(entity);
  const collec = model.collections?.find((c) => c.id === collecId);
  const rows = await apiGet<RecordData[]>(`${entity}/collec/${collecId}`, {
    params: { id },
    signal,
  });
  return restToRecords(collec?.fields, rows);
}

// - add a record
export async function insertOne(
  entity: string,
  data: RecordData,
): Promise<RecordData> {
  const model = modelOrThrow(entity);
  const row = await apiPost<RecordData>(entity, {
    body: recordToRest(model, data),
  });
  return restToRecord(model.fields, row || {});
}

// - insert several records (import of a CSV): the API inserts the valid ones
//   and lists the others in errors (row: position in this list, from 1)
export interface InsertManyResult {
  inserted: number;
  errors: { row: number; message: string; invalids?: unknown[] }[];
}
export async function insertMany(
  entity: string,
  records: RecordData[],
): Promise<InsertManyResult> {
  const model = modelOrThrow(entity);
  const res = await apiPost<InsertManyResult>(`${entity}/bulk`, {
    body: { records: records.map((r) => recordToRest(model, r)) },
  });
  return res || { inserted: 0, errors: [] };
}

// - update a record (only the changed fields are sent)
// - the API must allow PATCH in its "Access-Control-Allow-Methods" header,
//   otherwise browsers block the request (PUT hits the same end-point)
export async function updateOne(
  entity: string,
  id: RecordId,
  data: RecordData,
): Promise<RecordData> {
  const model = modelOrThrow(entity);
  const row = await apiPatch<RecordData>(`${entity}/${id}`, {
    body: recordToRest(model, data),
  });
  return restToRecord(model.fields, row || {});
}

// - delete a record
export async function deleteOne(
  entity: string,
  id: RecordId,
): Promise<{ id: RecordId }> {
  modelOrThrow(entity);
  return apiDelete<{ id: RecordId }>(`${entity}/${id}`);
}

// - delete several records in one call ("todo/1,2,3"); answers the ids
// - deleted (the records the user can't change are not deleted).
// - The Designer objects (dataSource) take one id per call.
export async function deleteMany(
  entity: string,
  ids: RecordId[],
): Promise<RecordId[]> {
  const model = modelOrThrow(entity);
  if (!ids.length) return [];
  if (model.dataSource) {
    const res = await Promise.allSettled(
      ids.map((id) => deleteOne(entity, id)),
    );
    const failed = res.find((r) => r.status === "rejected");
    if (failed && !res.some((r) => r.status === "fulfilled")) {
      throw (failed as PromiseRejectedResult).reason;
    }
    return ids.filter((_id, i) => res[i].status === "fulfilled");
  }
  const data = await apiDelete<{ id: RecordId } | { id: RecordId }[] | null>(
    `${entity}/${ids.map((id) => encodeURIComponent(String(id))).join(",")}`,
  );
  return (Array.isArray(data) ? data : data ? [data] : []).map((r) => r.id);
}

//#region  ----- Mass update ----------------------------

// - one change of a mass update (one field)
export interface MassUpdateRequest {
  field: string;
  op: string;
  value?: string;
  value2?: string;
}

// - paging and sorting do not apply to a mass update
const filtersOf = (query: ManyQueryOptions) =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([k]) => !["order", "page", "pageSize"].includes(k),
    ),
  );

// - change one field of all the records matching the filters (in the query)
export async function massUpdate(
  entity: string,
  query: ManyQueryOptions,
  changes: MassUpdateRequest[],
): Promise<{ count: number }> {
  modelOrThrow(entity);
  return apiPost<{ count: number }>(`${entity}/massupdate`, {
    params: filtersOf(query),
    body: { changes },
  });
}

export interface MassUpdatePreviewRow {
  id: number;
  /** Value of the title field */
  title: unknown;
  /** For each change: value of the field now and after the update */
  values: { current: unknown; proposed: unknown }[];
}

// - first records which would be changed, w/ current and new values
export async function massUpdatePreview(
  entity: string,
  query: ManyQueryOptions,
  changes: MassUpdateRequest[],
  signal?: AbortSignal,
): Promise<MassUpdatePreviewRow[]> {
  modelOrThrow(entity);
  const res = await apiPost<{ rows: MassUpdatePreviewRow[] }>(
    `${entity}/massupdate`,
    { params: filtersOf(query), body: { changes, preview: true }, signal },
  );
  return res?.rows || [];
}
//#endregion

//#region  ----- Comments ----------------------------

// - comments of a record (oldest first)
export async function getComments(
  entity: string,
  id: RecordId,
  signal?: AbortSignal,
): Promise<RecordComment[]> {
  modelOrThrow(entity);
  return (
    (await apiGet<RecordComment[]>(`${entity}/${id}/comments`, { signal })) ||
    []
  );
}

export async function addComment(
  entity: string,
  id: RecordId,
  body: string,
): Promise<{ id: number }> {
  modelOrThrow(entity);
  return apiPost<{ id: number }>(`${entity}/${id}/comments`, {
    body: { body },
  });
}

export async function updateComment(
  entity: string,
  id: RecordId,
  commentId: number,
  body: string,
): Promise<{ id: number }> {
  modelOrThrow(entity);
  return apiPatch<{ id: number }>(`${entity}/${id}/comments/${commentId}`, {
    body: { body },
  });
}

// - delete a comment (its author or an admin)
export async function deleteComment(
  entity: string,
  id: RecordId,
  commentId: number,
): Promise<{ id: number }> {
  modelOrThrow(entity);
  return apiDelete<{ id: number }>(`${entity}/${id}/comments/${commentId}`);
}
//#endregion

//#region  ----- Favorites ----------------------------

// - is the record a favorite of the user
export async function getFavorite(
  entity: string,
  id: RecordId,
  signal?: AbortSignal,
): Promise<boolean> {
  modelOrThrow(entity);
  const res = await apiGet<{ favorite: boolean }>(`${entity}/${id}/favorite`, {
    signal,
  });
  return !!res?.favorite;
}

// - add the record to the favorites of the user (or remove it)
export async function setFavorite(
  entity: string,
  id: RecordId,
  favorite: boolean,
): Promise<boolean> {
  modelOrThrow(entity);
  const url = `${entity}/${id}/favorite`;
  const res = favorite
    ? await apiPost<{ favorite: boolean }>(url, {})
    : await apiDelete<{ favorite: boolean }>(url);
  return !!res?.favorite;
}
//#endregion

//#region  ----- Chat ----------------------------

// - send the conversation, get it back w/ the answer of Claude (and the
//   tools it used)
export async function postChat({
  messages,
  context,
}: ChatRequest): Promise<ChatMessage[]> {
  const res = await apiPost<{ messages: ChatMessage[] }>("chat", {
    body: { messages, context },
  });
  return res?.messages || messages;
}
//#endregion

//#region  ----- Tags ----------------------------

// - tags of a record (sorted names)
export async function getTags(
  entity: string,
  id: RecordId,
  signal?: AbortSignal,
): Promise<string[]> {
  modelOrThrow(entity);
  return (await apiGet<string[]>(`${entity}/${id}/tags`, { signal })) || [];
}

// - tags of an object w/ their number of records (for suggestions)
export async function getEntityTags(
  entity: string,
  signal?: AbortSignal,
): Promise<EntityTag[]> {
  modelOrThrow(entity);
  return (await apiGet<EntityTag[]>(`${entity}/tags`, { signal })) || [];
}

// - add a tag to a record: returns its tags
export async function addTag(
  entity: string,
  id: RecordId,
  name: string,
): Promise<string[]> {
  modelOrThrow(entity);
  return (
    (await apiPost<string[]>(`${entity}/${id}/tags`, { body: { name } })) || []
  );
}

// - remove a tag from a record: returns its tags
export async function removeTag(
  entity: string,
  id: RecordId,
  name: string,
): Promise<string[]> {
  modelOrThrow(entity);
  return (
    (await apiDelete<string[]>(
      `${entity}/${id}/tags/${encodeURIComponent(name)}`,
    )) || []
  );
}
//#endregion

// - upload a file (image or document) for a record
// - the response contains the file name
export async function uploadOne(
  entity: string,
  id: RecordId,
  field: string,
  file: File,
): Promise<{ filename?: string }> {
  const body = new FormData();
  body.append(field, file);
  const response = await fetch(apiUrl(`${entity}/upload/${id}`, { field }), {
    method: "POST",
    body,
  });
  if (!response.ok) {
    throw new ApiError(
      `Upload failed (${response.status} ${response.statusText}).`,
      response.status,
    );
  }
  return response.json();
}
//#endregion

//#region  ----- LOV and Lookup ----------------------------

// - get the list of values of one field
export async function getLov(
  entity: string,
  fieldId: string,
  search?: string,
  signal?: AbortSignal,
): Promise<LovListItem[]> {
  const rows = await apiGet<LovListItem[]>(`${entity}/lov/${fieldId}`, {
    params: { search },
    signal,
  });
  return rows || [];
}

// - add values to the table of a list of values (the missing ones), get the
//   ids of all of them (import of a CSV)
export async function addLovValues(
  entity: string,
  fieldId: string,
  names: string[],
): Promise<LovListItem[]> {
  const rows = await apiPost<LovListItem[]>(`${entity}/lov/${fieldId}`, {
    body: { names },
  });
  return rows || [];
}

// - get the lists of values of all the "lov" fields without a list in the model
export async function getLOVs(
  entity: string,
  fieldIds: string[],
  signal?: AbortSignal,
): Promise<LovsResult> {
  const lists = await Promise.all(
    fieldIds.map((fieldId) => {
      // - field of a collection ("albums.genre"), or of the record of a lov
      // - field ("wine.type"): the list of its object
      const dot = fieldId.indexOf(".");
      if (dot > 0) {
        const m = getModel(entity);
        const id = fieldId.slice(0, dot);
        const object =
          m?.collections?.find((x) => x.id === id)?.object ||
          m?.fieldsH?.[id]?.object;
        return object
          ? getLov(object, fieldId.slice(dot + 1), undefined, signal)
          : Promise.resolve([]);
      }
      return getLov(entity, fieldId, undefined, signal);
    }),
  );
  const lovs: LovsResult = {};
  fieldIds.forEach((fieldId, idx) => {
    lovs[fieldId] = lists[idx];
  });
  return lovs;
}

// - lookup records of an object (for the typeahead of "lov" fields w/ an object)
export async function getObjectSearch(
  entity: string,
  search?: string,
  signal?: AbortSignal,
): Promise<LovOption[]> {
  // - the API uses the model id as field id to search the object itself
  const rows = await getLov(entity, entity, search, signal);
  return rows.map((row) => ({
    id: row.id,
    name: row.text,
    icon: row.icon,
  }));
}
//#endregion

//#region  ----- Analytics ----------------------------

// - get the data of one chart (count of records grouped by field value)
export async function getChart(
  entity: string,
  fieldId: string,
  options?: ManyQueryOptions,
  signal?: AbortSignal,
): Promise<ChartDatum[]> {
  const model = modelOrThrow(entity);
  // - same filters and search as the list (paging and sorting don't apply)
  const params: ManyQueryOptions = { ...options };
  delete params.order;
  delete params.page;
  delete params.pageSize;
  const rows = await apiGet<RecordData[]>(`${entity}/chart/${fieldId}`, {
    params,
    signal,
  });
  const data = restToChart(rows);
  // - numbers: values and ranges in the format of the field
  const f = model.fieldsH?.[fieldId];
  if (f && fieldIsNumber(f) && !f.isArray) {
    return data.map((d) => ({
      ...d,
      label:
        d.from !== undefined
          ? `${numFieldValue(f, Number(d.from))} – ${numFieldValue(f, Number(d.to))}`
          : numFieldValue(f, Number(d.id)),
    }));
  }
  return data;
}

// - get statistics on all the fields of a model
export async function getStats(
  entity: string,
  options?: ManyQueryOptions,
  signal?: AbortSignal,
): Promise<StatsData> {
  const model = modelOrThrow(entity);
  // - same filters and search as the list (paging and sorting don't apply)
  const params: ManyQueryOptions = { ...options };
  delete params.order;
  delete params.page;
  delete params.pageSize;
  const stats = await apiGet<StatsData>(`${entity}/stats`, { params, signal });
  return restToStats(model, stats || {});
}
//#endregion

//#region  ----- Models (stored on the server) ----------------------------

//#region  ----- Login ----------------------------

export const getSession = (signal?: AbortSignal) =>
  apiGet<Session>("auth/me", { signal });

export const login = (email: string, password: string) =>
  apiPost<{ user: AuthUser }>("auth/login", { body: { email, password } });

// - "Sign in with Google": the ID token Google gave the browser
export const loginGoogle = (credential: string) =>
  apiPost<{ user: AuthUser }>("auth/google", { body: { credential } });

export const logout = () => apiPost<{ ok: boolean }>("auth/logout");

// - profile of the user logged in (name, avatar color, profile, links)
export const getMyProfile = (signal?: AbortSignal) =>
  apiGet<MyProfile>("auth/me/profile", { signal });

// - changes the profile of the user logged in (only the fields given)
export const updateMe = (changes: MyProfile) =>
  apiPatch<{ user: AuthUser }>("auth/me", { body: changes });

// - users (admin role)
export const getUsers = (signal?: AbortSignal) =>
  apiGet<UserInfo[]>("auth/users", { signal });

export const createUser = (user: {
  email: string;
  name?: string;
  role: Role;
  password?: string;
}) => apiPost<UserSaveResult>("auth/users", { body: user });

export const updateUser = (
  id: number,
  changes: {
    name?: string;
    role?: Role;
    active?: boolean;
    password?: string;
    resetPassword?: boolean;
  },
) => apiPatch<UserSaveResult>(`auth/users/${id}`, { body: changes });

export const deleteUser = (id: number) =>
  apiDelete<{ id: number }>(`auth/users/${id}`);
//#endregion

// - content of a link (Google Sheet, CSV or JSON), read by the server (the
//   browser can't read most links: CORS). Throws if it can't be read.
export interface UrlData {
  text: string;
  format: "csv" | "json";
  /** Name of the source (ex: "Google Sheet", "example.com") */
  label: string;
}
export const getUrlData = (url: string) =>
  apiPost<UrlData>("meta/import/url", { body: { url } });

// - OpenAPI spec of the API, for some objects (default: all)
export const getOpenApi = (models: string[] = [], signal?: AbortSignal) =>
  apiGet<Record<string, unknown>>("openapi.json", {
    params: models.length ? { models: models.join(",") } : undefined,
    signal,
  });

// - number of records and comments of each object (page "My Apps")
export const getCounts = (signal?: AbortSignal) =>
  apiGet<ObjectCounts[]>("counts", { signal });

// - JSON Schema of the metamodel (to check models in the Designer)
export const getModelSchema = (signal?: AbortSignal) =>
  apiGet<JSONSchema7>("meta/schema", { signal });

// - all models (full models, as stored)
export const getModelDefs = (signal?: AbortSignal) =>
  apiGet<ModelDef[]>("meta/models", { signal });

export const getModelDef = (id: string, signal?: AbortSignal) =>
  apiGet<ModelDef>(`meta/models/${encodeURIComponent(id)}`, { signal });

export const getModelHistory = (id: string, signal?: AbortSignal) =>
  apiGet<ModelVersion[]>(`meta/models/${encodeURIComponent(id)}/history`, {
    signal,
  });

export const getModelVersion = (
  id: string,
  version: number,
  signal?: AbortSignal,
) =>
  apiGet<ModelDef>(`meta/models/${encodeURIComponent(id)}/history/${version}`, {
    signal,
  });

// - create (isNew) or update a model; "dryRun" only checks it and lists
//   the changes to the database
export const saveModelDef = (
  model: ModelDef,
  { isNew = false, dryRun = false } = {},
) => {
  const params = dryRun ? { dryRun: true } : undefined;
  return isNew
    ? apiPost<SaveModelResult>("meta/models", { body: model, params })
    : apiPut<SaveModelResult>(`meta/models/${encodeURIComponent(model.id)}`, {
        body: model,
        params,
      });
};

// - tables of the database, and the model proposed for one of them
export const getDbTables = (signal?: AbortSignal) =>
  apiGet<DbTable[]>("meta/db/tables", { signal });

export const getTableModel = (table: string, signal?: AbortSignal) =>
  apiGet<TableModel>(`meta/db/tables/${encodeURIComponent(table)}/model`, {
    signal,
  });

// - library of app templates of the Setup page
export const getTemplates = (signal?: AbortSignal) =>
  apiGet<TemplateInfo[]>("meta/templates", { signal });

// - create apps from templates (models, tables and sample data)
export const installTemplates = (
  ids: string[],
  sampleData = true,
  copies: Record<string, { name: string; newTables: boolean }> = {},
  params: Record<string, Record<string, string>> = {},
) =>
  apiPost<TemplateReport[]>("meta/templates/install", {
    body: { ids, sampleData, copies, params },
  });

// - refresh the records of a model from its outside source (ex: GitHub)
export const fetchFromSource = (entity: string) =>
  apiPost<{ added: number; updated: number; total: number }>(
    `${encodeURIComponent(entity)}/source/fetch`,
  );

// - who can see an app: private, managed or public (owner and admins)
export const setModelVisibility = (id: string, visibility: Visibility) =>
  apiPut<{ id: string; owner: number | null; visibility: Visibility }>(
    `meta/models/${encodeURIComponent(id)}/visibility`,
    { body: { visibility } },
  );

// - delete a model (the server keeps its table and data)
export const deleteModelDef = (id: string) =>
  apiDelete<{ id: string }>(`meta/models/${encodeURIComponent(id)}`);
//#endregion

const dao = {
  massUpdate,
  massUpdatePreview,
  getMany,
  getManyCSVUrl,
  downloadMany,
  getOne,
  getCollec,
  insertOne,
  insertMany,
  updateOne,
  deleteOne,
  deleteMany,
  uploadOne,
  getLov,
  getLOVs,
  getObjectSearch,
  getChart,
  getStats,
  getSession,
  login,
  loginGoogle,
  logout,
  getMyProfile,
  updateMe,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getModelSchema,
  getModelDefs,
  getModelDef,
  getModelHistory,
  getModelVersion,
  saveModelDef,
  setModelVisibility,
  deleteModelDef,
  getUrlData,
  getCounts,
  getOpenApi,
  getDbTables,
  getTableModel,
};

export default dao;
