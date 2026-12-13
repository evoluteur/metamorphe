/*
  @metamorphe/ui :: dao/queries.ts

  TanStack Query hooks for the REST API (see "src/dao/dao.ts").
*/

import { useCallback, useMemo } from "react";
import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import {
  addComment,
  deleteComment,
  updateComment,
  getComments,
  getFavorite,
  setFavorite,
  getTags,
  getEntityTags,
  postChat,
  addTag,
  removeTag,
  deleteOne,
  deleteMany,
  deleteModelDef,
  getChart,
  getCollec,
  getLOVs,
  addLovValues,
  getMany,
  massUpdate,
  massUpdatePreview,
  getObjectSearch,
  getOne,
  getSome,
  getStats,
  getModelDef,
  getModelDefs,
  getModelHistory,
  getModelSchema,
  getUrlData,
  getRecordsSample,
  getCounts,
  getOpenApi,
  getDbTables,
  getTableModel,
  getTemplates,
  installTemplates,
  getSession,
  login,
  loginGoogle,
  logout,
  updateMe,
  getMyProfile,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getModelVersion,
  insertOne,
  insertMany,
  saveModelDef,
  setModelVisibility,
  updateOne,
  type MassUpdateRequest,
} from "./dao";
import { restToModel } from "./mapping";
import {
  getModel,
  modelsArray,
  setModel,
  setModels,
  setModelsError,
  removeModel,
  setModelVisibility as setModelVisibilityMoMa,
} from "utils/moMa";
import { getSession as getSessionNow, setSession } from "utils/session";
import { viewVisibleTo, type ViewDef } from "utils/customViews";
import { staleTime } from "./queryClient";
import type { RecordData, Visibility } from "types/model";
import type {
  ManyQueryOptions,
  ManyResult,
  ModelDef,
  MyProfile,
  RecordId,
  Role,
} from "types/api";
import type { Model } from "types/model";
import { applyLayout, type LayoutDraft } from "utils/layout";
import { applyManyFields, type ManyFieldRow } from "utils/manyFields";

//#region  ----- Query keys ----------------------------

// - all the keys of a model start w/ ["evol", entity] so that
//   a single call invalidates every query of that model
export const queryKeys = {
  entity: (entity: string) => ["evol", entity] as const,
  many: (entity: string, options?: ManyQueryOptions) =>
    ["evol", entity, "many", options || {}] as const,
  one: (entity: string, id: RecordId) => ["evol", entity, "one", id] as const,
  some: (entity: string, ids: RecordId[]) =>
    ["evol", entity, "some", ids.join(",")] as const,
  collec: (entity: string, collecId: string, id: RecordId) =>
    ["evol", entity, "collec", collecId, id] as const,
  // - (w/ the fields: other views ask for other lists of the same model)
  lovs: (entity: string, fieldIds: string[] = []) =>
    ["evol", entity, "lovs", [...fieldIds].sort().join(",")] as const,
  lovSearch: (entity: string, search: string) =>
    ["evol", entity, "lov-search", search] as const,
  chart: (entity: string, fieldId: string, options?: ManyQueryOptions) =>
    ["evol", entity, "chart", fieldId, options || {}] as const,
  stats: (entity: string, options?: ManyQueryOptions) =>
    ["evol", entity, "stats", options || {}] as const,
  comments: (entity: string, id: RecordId) =>
    ["evol", entity, "comments", id] as const,
  favorite: (entity: string, id: RecordId) =>
    ["evol", entity, "favorite", id] as const,
  tags: (entity: string, id: RecordId) => ["evol", entity, "tags", id] as const,
  entityTags: (entity: string) => ["evol", entity, "tags-all"] as const,
  // - models stored on the server (Designer)
  modelDefs: () => ["evol-meta", "models"] as const,
  modelDef: (id: string) => ["evol-meta", "models", id] as const,
  modelHistory: (id: string) => ["evol-meta", "models", id, "history"] as const,
  modelSchema: () => ["evol-meta", "schema"] as const,
  // - all models, loaded at startup (and after login)
  modelsBoot: (userId: number | null) => ["evol-meta", "boot", userId] as const,
  session: () => ["evol-auth", "session"] as const,
  users: () => ["evol-auth", "users"] as const,
};
//#endregion

//#region  ----- Queries ----------------------------

// - list of records (List and Cards views)
export const useMany = (entity: string, options?: ManyQueryOptions) =>
  useQuery({
    queryKey: queryKeys.many(entity, options),
    queryFn: ({ signal }) => getMany(entity, options, signal),
    enabled: !!entity,
    placeholderData: keepPreviousData,
  });

// - first records of several entities (Network view)
export const useWorldRecords = (
  entities: string[],
  limit = 50,
  // - search and filters of each object (Network page)
  queries: Record<string, ManyQueryOptions> = {},
) => {
  // - the same objects (records, totals) while the data doesn't change: the
  // - Network graph isn't redrawn on every render (ex: a card on hover)
  const entitiesKey = entities.join(",");
  const combine = useCallback(
    (results: UseQueryResult<ManyResult>[]) => {
      const ids = entitiesKey ? entitiesKey.split(",") : [];
      const records: Record<string, RecordData[]> = {};
      // - number of all the records of each object (w/o search and filters)
      const totals: Record<string, number> = {};
      ids.forEach((entity, i) => {
        const data = results[i]?.data;
        records[entity] = data?.rows || [];
        totals[entity] = data ? (data.totalAll ?? data.fullCount ?? 0) : 0;
      });
      return {
        records,
        totals,
        isLoading: results.some((r) => r.isLoading),
        error: results.find((r) => r.error)?.error as Error | undefined,
      };
    },
    [entitiesKey],
  );
  return useQueries({
    queries: entities.map((entity) => {
      const q = { ...queries[entity], pageSize: limit };
      return {
        queryKey: queryKeys.many(entity, q),
        queryFn: ({ signal }: { signal: AbortSignal }) =>
          getMany(entity, q, signal),
      };
    }),
    combine,
  });
};

// - single record (Browse and Edit views)
export const useOne = (entity: string, id: RecordId) =>
  useQuery({
    queryKey: queryKeys.one(entity, id),
    queryFn: ({ signal }) => getOne(entity, id, signal),
    enabled: !!entity && !!id,
  });

// - custom views of an object (model "view", table "evol_view") of a kind
//   (utils/customViews viewKinds), in order, that the role can see
export const useCustomViews = (
  entity: string,
  kind: number,
  role: Role | null | undefined,
) => {
  const options = {
    entity: "eq." + entity,
    kind: "eq." + kind,
    order: "position,label",
  };
  const { data } = useQuery({
    queryKey: queryKeys.many("view", options),
    queryFn: ({ signal }) => getMany("view", options, signal),
    // - only w/ the model "view" (and not for the views themselves)
    enabled: !!entity && entity !== "view" && !!getModel("view"),
  });
  return useMemo(
    () =>
      ((data?.rows || []) as ViewDef[]).filter((v) =>
        viewVisibleTo(v.roles, role),
      ),
    [data, role],
  );
};

// - several records by id, w/ all their fields (ex: the Compare view)
export const useSome = (entity: string, ids: RecordId[]) =>
  useQuery({
    queryKey: queryKeys.some(entity, ids),
    queryFn: ({ signal }) => getSome(entity, ids, signal),
    enabled: !!entity && ids.length > 0,
  });

// - comments of a record
export const useComments = (entity: string, id: RecordId, enabled = true) =>
  useQuery({
    queryKey: queryKeys.comments(entity, id),
    queryFn: ({ signal }) => getComments(entity, id, signal),
    enabled: enabled && !!entity && !!id,
  });

// - is the record a favorite of the user
export const useFavorite = (entity: string, id: RecordId, enabled = true) =>
  useQuery({
    queryKey: queryKeys.favorite(entity, id),
    queryFn: ({ signal }) => getFavorite(entity, id, signal),
    enabled: enabled && !!entity && !!id,
    retry: false,
  });

// - tags of a record
export const useTags = (entity: string, id: RecordId, enabled = true) =>
  useQuery({
    queryKey: queryKeys.tags(entity, id),
    queryFn: ({ signal }) => getTags(entity, id, signal),
    enabled: enabled && !!entity && !!id,
    retry: false,
  });

// - tags of an object (suggestions when tagging)
export const useEntityTags = (entity: string, enabled = true) =>
  useQuery({
    queryKey: queryKeys.entityTags(entity),
    queryFn: ({ signal }) => getEntityTags(entity, signal),
    enabled: enabled && !!entity,
    retry: false,
  });

// - one sub-collection of a record
export const useCollec = (entity: string, collecId: string, id: RecordId) =>
  useQuery({
    queryKey: queryKeys.collec(entity, collecId, id),
    queryFn: ({ signal }) => getCollec(entity, collecId, id, signal),
    enabled: !!entity && !!collecId && !!id,
  });

// - lists of values of the model fields missing a list (dropdowns)
export const useLOVs = (entity: string, fieldIds: string[] | undefined) =>
  useQuery({
    queryKey: queryKeys.lovs(entity, fieldIds),
    queryFn: ({ signal }) => getLOVs(entity, fieldIds || [], signal),
    enabled: !!entity && !!fieldIds?.length,
    // - lists of values rarely change
    staleTime: Math.max(staleTime, 10 * 60 * 1000),
  });

// - lookup in another object (typeahead of "lov" fields w/ an object)
export const useObjectSearch = (entity: string, search: string) =>
  useQuery({
    queryKey: queryKeys.lovSearch(entity, search),
    queryFn: ({ signal }) => getObjectSearch(entity, search, signal),
    enabled: !!entity && search.length > 1,
    placeholderData: keepPreviousData,
  });

// - data of one chart
export const useChart = (
  entity: string,
  fieldId: string | undefined,
  options?: ManyQueryOptions,
) =>
  useQuery({
    queryKey: queryKeys.chart(entity, fieldId || "", options),
    queryFn: ({ signal }) =>
      getChart(entity, fieldId as string, options, signal),
    placeholderData: keepPreviousData,
    enabled: !!entity && !!fieldId,
  });

// - statistics on all the fields of a model
export const useStats = (entity: string, options?: ManyQueryOptions) =>
  useQuery({
    queryKey: queryKeys.stats(entity, options),
    queryFn: ({ signal }) => getStats(entity, options, signal),
    enabled: !!entity,
  });
//#endregion

//#region  ----- Login ----------------------------

// - who is logged in (also kept in utils/session for the components)
export const useSession = () =>
  useQuery({
    queryKey: queryKeys.session(),
    queryFn: async ({ signal }) => {
      const s = await getSession(signal);
      setSession(s);
      return s;
    },
    staleTime: Infinity,
    retry: false,
  });

// - log in, then the models are loaded again (for this user)
export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: ({ user }) => {
      const s = { authEnabled: true, user, role: user.role };
      setSession(s);
      queryClient.setQueryData(queryKeys.session(), s);
    },
  });
};

// - log in w/ Google (new users are viewers)
export const useGoogleLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credential: string) => loginGoogle(credential),
    onSuccess: ({ user }) => {
      const s = { authEnabled: true, user, role: user.role };
      setSession(s);
      queryClient.setQueryData(queryKeys.session(), s);
    },
  });
};

// - profile of the user logged in (Preferences)
export const useMyProfile = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.session(), "profile"],
    queryFn: ({ signal }) => getMyProfile(signal),
    enabled,
  });

// - changes the profile of the user logged in (name, avatar color...)
export const useUpdateMe = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMe,
    onSuccess: ({ user }, changes) => {
      const s = { ...getSessionNow(), user };
      setSession(s);
      queryClient.setQueryData(queryKeys.session(), s);
      queryClient.setQueryData(
        [...queryKeys.session(), "profile"],
        (p: MyProfile | undefined) => ({ ...p, ...changes }),
      );
    },
  });
};

// - log out: forget everything that was loaded for this user
export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["evol"] });
      queryClient.removeQueries({ queryKey: ["evol-meta"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.session() });
    },
  });
};

// - users (admin role)
export const useUsers = () =>
  useQuery({
    queryKey: queryKeys.users(),
    queryFn: ({ signal }) => getUsers(signal),
    staleTime: 0,
  });

const useUsersMutation = <T>(fn: (args: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.users() }),
  });
};

export const useCreateUser = () => useUsersMutation(createUser);

export const useUpdateUser = () =>
  useUsersMutation(
    ({
      id,
      changes,
    }: {
      id: number;
      changes: Parameters<typeof updateUser>[1];
    }) => updateUser(id, changes),
  );

export const useDeleteUser = () => useUsersMutation(deleteUser);

// - load all the models (once logged in, if a login is needed)
export const useModelsBoot = (enabled: boolean, userId: number | null) =>
  useQuery({
    queryKey: queryKeys.modelsBoot(userId),
    queryFn: async ({ signal }) => {
      try {
        const defs = await getModelDefs(signal);
        setModels((defs || []).map(restToModel));
      } catch (err) {
        console.error("Could not get the models from the server.", err);
        setModelsError((err as Error).message);
      }
      return true;
    },
    enabled,
    staleTime: Infinity,
    retry: false,
  });
//#endregion

//#region  ----- Models (Designer) ----------------------------

// - models are edited: never served from the cache
export const useModelDefs = () =>
  useQuery({
    queryKey: queryKeys.modelDefs(),
    queryFn: ({ signal }) => getModelDefs(signal),
    staleTime: 0,
  });

export const useModelDef = (id: string | undefined) =>
  useQuery({
    queryKey: queryKeys.modelDef(id || ""),
    queryFn: ({ signal }) => getModelDef(id!, signal),
    enabled: !!id,
    staleTime: 0,
  });

export const useModelHistory = (id: string | undefined) =>
  useQuery({
    queryKey: queryKeys.modelHistory(id || ""),
    queryFn: ({ signal }) => getModelHistory(id!, signal),
    enabled: !!id,
    staleTime: 0,
  });

// - JSON Schema of the metamodel (doesn't change while the app runs)
export const useModelSchema = () =>
  useQuery({
    queryKey: queryKeys.modelSchema(),
    queryFn: ({ signal }) => getModelSchema(signal),
    staleTime: Infinity,
    retry: false,
  });

// - get an old version of a model (to load it in the editor)
export const useFetchModelVersion = () => {
  const queryClient = useQueryClient();
  return (id: string, version: number) =>
    queryClient.fetchQuery({
      queryKey: [...queryKeys.modelHistory(id), version],
      queryFn: ({ signal }) => getModelVersion(id, version, signal),
      staleTime: Infinity,
    });
};

// - add many records (CSV import), in batches (one request each, the API
//   allows up to 1000); a record that fails doesn't stop the others
export interface InsertRecordsResult {
  inserted: number;
  errors: { row: number; message: string }[];
}
// - add values to lists of values: { fieldId: names } => { fieldId: { name: id } }
//   (names in lower case; the ids come from the database)
export const useAddLovValues = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      entity,
      values,
    }: {
      entity: string;
      values: Record<string, string[]>;
    }): Promise<Record<string, Record<string, number>>> => {
      const ids: Record<string, Record<string, number>> = {};
      for (const [fieldId, names] of Object.entries(values)) {
        const rows = await addLovValues(entity, fieldId, names);
        ids[fieldId] = Object.fromEntries(
          rows.map((r) => [String(r.text).trim().toLowerCase(), Number(r.id)]),
        );
      }
      return ids;
    },
    onSuccess: (_result, { entity }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
    },
  });
};

export const useInsertRecords = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      entity,
      records,
      onProgress,
      batchSize = 200,
    }: {
      entity: string;
      records: RecordData[];
      onProgress?: (done: number) => void;
      batchSize?: number;
    }): Promise<InsertRecordsResult> => {
      const result: InsertRecordsResult = { inserted: 0, errors: [] };
      for (let start = 0; start < records.length; start += batchSize) {
        const batch = records.slice(start, start + batchSize);
        try {
          const res = await insertMany(entity, batch);
          result.inserted += res.inserted;
          res.errors.forEach((e) =>
            result.errors.push({
              row: start + e.row,
              message: [
                e.message,
                ...((e.invalids || []) as { id: string; condition: string }[])
                  .filter((i) => i && i.id)
                  .map((i) => `${i.id}: ${i.condition}`),
              ].join(" "),
            }),
          );
        } catch (err) {
          // - the whole batch failed (network, rights...)
          const message = err instanceof Error ? err.message : String(err);
          batch.forEach((_r, i) =>
            result.errors.push({ row: start + i + 1, message }),
          );
        }
        onProgress?.(start + batch.length);
      }
      return result;
    },
    onSuccess: (_result, { entity }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
    },
  });
};

// - save the layout of the Browse and Edit views ("Edit layout" mode) in the
//   model: gets the stored model, changes its layout (panels, fields width), saves it
export const useSaveLayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      model,
      draft,
    }: {
      model: Model;
      draft: LayoutDraft;
    }) => {
      const def = await getModelDef(model.id);
      return saveModelDef(applyLayout(def, model, draft));
    },
    onSuccess: (result) => {
      const id = result.model.id;
      setModel(restToModel(result.model));
      queryClient.setQueryData(queryKeys.modelDef(id), result.model);
      queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modelHistory(id) });
    },
  });
};

// - save the fields of the List and Cards views (labels, inMany) in the
//   model ("Designer > List and Cards fields"), the lists are fetched again
export const useSaveManyFields = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      entity,
      rows,
    }: {
      entity: string;
      rows: ManyFieldRow[];
    }) => saveModelDef(applyManyFields(await getModelDef(entity), rows)),
    onSuccess: (result) => {
      const id = result.model.id;
      setModel(restToModel(result.model));
      queryClient.setQueryData(queryKeys.modelDef(id), result.model);
      queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modelHistory(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(id) });
    },
  });
};

// - check or save a model; once saved, the views use it right away
export const useSaveModelDef = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      model,
      isNew = false,
      dryRun = false,
    }: {
      model: ModelDef;
      isNew?: boolean;
      dryRun?: boolean;
    }) => saveModelDef(model, { isNew, dryRun }),
    onSuccess: (result) => {
      if (!result.dryRun) {
        const id = result.model.id;
        setModel(restToModel(result.model));
        queryClient.setQueryData(queryKeys.modelDef(id), result.model);
        queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
        queryClient.invalidateQueries({ queryKey: queryKeys.modelHistory(id) });
        // - the records of the model may have new fields
        queryClient.invalidateQueries({ queryKey: queryKeys.entity(id) });
      }
    },
  });
};

// - who can see an app (private, managed, public): the sidebar and the
//   Designer follow right away
export const useSetModelVisibility = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, visibility }: { id: string; visibility: Visibility }) =>
      setModelVisibility(id, visibility),
    onSuccess: (r) => {
      setModelVisibilityMoMa(r.id, r.visibility);
      queryClient.setQueryData<ModelDef>(queryKeys.modelDef(r.id), (def) =>
        def ? { ...def, _visibility: r.visibility } : def,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
      queryClient.invalidateQueries({ queryKey: ["evol-meta", "counts"] });
    },
  });
};

export const useDeleteModelDef = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteModelDef(id),
    onSuccess: (_data, id) => {
      removeModel(id);
      queryClient.removeQueries({ queryKey: queryKeys.modelDef(id) });
      queryClient.removeQueries({ queryKey: queryKeys.entity(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
    },
  });
};

// - move the models of a section (world) of the menu to another one: renames
//   the section, or (w/o "to") deletes it (the models go to "Other")
export const useMoveWorld = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ from, to }: { from: string; to?: string }) => {
      const ids = modelsArray
        .filter((m) => !m.dataSource && (m.world || "") === from)
        .map((m) => m.id);
      // - one after the other (each save changes the stored model)
      for (const id of ids) {
        const def = await getModelDef(id);
        const changed: ModelDef = { ...def };
        if (to) {
          changed.world = to;
        } else {
          delete changed.world;
        }
        const result = await saveModelDef(changed);
        setModel(restToModel(result.model));
        queryClient.setQueryData(queryKeys.modelDef(id), result.model);
      }
      return ids;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modelDefs() });
    },
  });
};
//#endregion

//#region  ----- Mutations ----------------------------

// - Designer objects and fields are the models: once one is saved, reload
//   the models so that every view uses them right away
const reloadModelsIfDesigner = async (
  queryClient: ReturnType<typeof useQueryClient>,
  entity: string,
) => {
  if (!getModel(entity)?.dataSource) {
    return;
  }
  await reloadModels(queryClient);
};

// - reload the models, then the data (views re-render w/ the new models)
const reloadModels = async (queryClient: ReturnType<typeof useQueryClient>) => {
  try {
    setModels(((await getModelDefs()) || []).map(restToModel));
  } catch (err) {
    console.error("Could not reload the models.", err);
  }
  queryClient.invalidateQueries({ queryKey: ["evol"] });
  queryClient.invalidateQueries({ queryKey: ["evol-meta"] });
};

// - insert or update a record (then re-fetch the queries of the model)
export const useSaveOne = (entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: RecordId | null; data: RecordData }) =>
      id ? updateOne(entity, id, data) : insertOne(entity, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
      reloadModelsIfDesigner(queryClient, entity);
    },
  });
};

// - delete a record
export const useDeleteOne = (entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: RecordId) => deleteOne(entity, id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.one(entity, id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
      reloadModelsIfDesigner(queryClient, entity);
    },
  });
};

// - change one field of the records matching the filters
export const useMassUpdate = (entity: string, query: ManyQueryOptions) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: MassUpdateRequest[]) =>
      massUpdate(entity, query, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
    },
  });
};

// - first records which would be changed by a mass update (when changes is set)
export const useMassUpdatePreview = (
  entity: string,
  query: ManyQueryOptions,
  changes: MassUpdateRequest[] | null,
) =>
  useQuery({
    queryKey: [...queryKeys.entity(entity), "massupdate", query, changes],
    queryFn: async ({ signal }) => {
      // - short delay so typing a value doesn't send a request per key
      await new Promise((resolve) => setTimeout(resolve, 300));
      signal.throwIfAborted();
      return massUpdatePreview(
        entity,
        query,
        changes as MassUpdateRequest[],
        signal,
      );
    },
    enabled: !!entity && !!changes?.length,
    placeholderData: keepPreviousData,
  });

// - after a comment is added, changed or deleted: the comments of the
//   record, the lists of the object (number of comments of the rows, filter
//   "with comments"), and the list of all the comments (model "comment")
const invalidateComments = (
  queryClient: ReturnType<typeof useQueryClient>,
  entity: string,
  id: RecordId,
  countChanged = true,
) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.comments(entity, id) });
  if (countChanged) {
    queryClient.invalidateQueries({ queryKey: ["evol", entity, "many"] });
  }
  queryClient.invalidateQueries({ queryKey: queryKeys.entity("comment") });
};

// - add a comment to a record
export const useAddComment = (entity: string, id: RecordId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => addComment(entity, id, body),
    onSuccess: () => invalidateComments(queryClient, entity, id),
  });
};

// - add a record to the favorites of the user, or remove it
export const useSetFavorite = (entity: string, id: RecordId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (favorite: boolean) => setFavorite(entity, id, favorite),
    onSuccess: (favorite) => {
      queryClient.setQueryData(queryKeys.favorite(entity, id), favorite);
      // - the lists of the object (stars of their rows)
      queryClient.invalidateQueries({
        queryKey: ["evol", entity, "many"],
      });
      // - the list of favorites (model "favorite")
      queryClient.invalidateQueries({ queryKey: queryKeys.entity("favorite") });
    },
  });
};

// - add several records to the favorites of the user, or remove them (rows
//   checked in the List and Cards views)
export const useSetFavorites = (entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, favorite }: { ids: RecordId[]; favorite: boolean }) =>
      Promise.all(ids.map((id) => setFavorite(entity, id, favorite))),
    onSuccess: (_r, { ids, favorite }) => {
      ids.forEach((id) =>
        queryClient.setQueryData(queryKeys.favorite(entity, id), favorite),
      );
      queryClient.invalidateQueries({
        queryKey: ["evol", entity, "many"],
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.entity("favorite") });
    },
  });
};

// - writes confirmed in the new messages of the chat: { data, models }
//   (models: a model saved, "model_save" w/ confirm: true)
export const chatWrites = (messages: { content?: unknown }[], from: number) => {
  const confirmed = messages
    .slice(from)
    .flatMap((m) => (Array.isArray(m.content) ? m.content : []))
    .filter((b) => b?.type === "tool_use" && b.input?.confirm === true) as {
    name?: string;
  }[];
  return {
    data: confirmed.length > 0,
    models: confirmed.some((b) => b.name === "model_save"),
  };
};

// - chat w/ Claude: once Claude changed data (a write confirmed), every view
//   gets the new data; once it changed a model, the views use the new model
export const useChat = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postChat,
    onSuccess: (messages, sent) => {
      const wrote = chatWrites(messages, sent.messages.length);
      if (wrote.models) {
        reloadModels(queryClient);
      } else if (wrote.data) {
        queryClient.invalidateQueries({ queryKey: ["evol"] });
      }
    },
  });
};

// - add a tag to a record, or remove it
export const useSetTag = (entity: string, id: RecordId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, add }: { name: string; add: boolean }) =>
      add ? addTag(entity, id, name) : removeTag(entity, id, name),
    onSuccess: (tags) => {
      queryClient.setQueryData(queryKeys.tags(entity, id), tags);
      // - suggestions, lists filtered by tag, and the list of tags (model "tag")
      queryClient.invalidateQueries({ queryKey: queryKeys.entityTags(entity) });
      queryClient.invalidateQueries({
        queryKey: ["evol", entity, "many"],
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.entity("tag") });
    },
  });
};

// - edit a comment of a record (its author)
export const useUpdateComment = (entity: string, id: RecordId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, body }: { commentId: number; body: string }) =>
      updateComment(entity, id, commentId, body),
    onSuccess: () => invalidateComments(queryClient, entity, id, false),
  });
};

// - delete a comment of a record
export const useDeleteComment = (entity: string, id: RecordId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: number) => deleteComment(entity, id, commentId),
    onSuccess: () => invalidateComments(queryClient, entity, id),
  });
};

// - delete a row of a sub-collection (refreshes the parent record too)
export const useDeleteCollecRow = (parentEntity: string, entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: RecordId) => deleteOne(entity, id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.one(entity, id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.entity(parentEntity),
      });
    },
  });
};

// - delete several rows in one call (refreshes the parent record too)
export const useDeleteManyRows = (parentEntity: string, entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: RecordId[]) => deleteMany(entity, ids),
    onSuccess: (deleted) => {
      deleted.forEach((id) =>
        queryClient.removeQueries({ queryKey: queryKeys.one(entity, id) }),
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.entity(parentEntity),
      });
      reloadModelsIfDesigner(queryClient, entity);
    },
  });
};

// - refresh the data of an entity (all its views)
export const useRefreshEntity = () => {
  const queryClient = useQueryClient();
  return (entity: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
};

// - duplicate a row of a sub-collection (same parent), the title gets " (copy)"
export const useDuplicateCollecRow = (parentEntity: string, entity: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: RecordId) => {
      const record = await getOne(entity, id);
      // - only a text title (not a date or a lov used as title)
      const m = getModel(entity);
      const tf = m?.titleField && m.fieldsH?.[m.titleField];
      if (tf && tf.type === "text" && typeof record[tf.id] === "string") {
        record[tf.id] = (record[tf.id] as string) + " (copy)";
      }
      return insertOne(entity, record);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.entity(entity) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.entity(parentEntity),
      });
    },
  });
};
//#endregion

const queries = {
  queryKeys,
  useMany,
  useOne,
  useCollec,
  useLOVs,
  useObjectSearch,
  useChart,
  useStats,
  useSaveOne,
  useDeleteOne,
  useMassUpdate,
  useMassUpdatePreview,
  useComments,
  useAddComment,
  useUpdateComment,
  useDeleteComment,
  useDeleteCollecRow,
  useRefreshEntity,
  useWorldRecords,
  useDuplicateCollecRow,
  useSession,
  useLogin,
  useGoogleLogin,
  useLogout,
  useModelsBoot,
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useModelDefs,
  useModelDef,
  useModelHistory,
  useModelSchema,
  useFetchModelVersion,
  useSaveModelDef,
  useSaveLayout,
  useSaveManyFields,
  useInsertRecords,
  useAddLovValues,
  useDeleteModelDef,
  useSetModelVisibility,
};

export default queries;

// - content of a link: Google Sheet, CSV or JSON (import page)
export const useUrlData = () =>
  useMutation({
    mutationFn: (url: string) => getUrlData(url),
  });

// - number of records and comments of each object (page "My Apps")
export const useCounts = () =>
  useQuery({
    queryKey: ["evol-meta", "counts"],
    queryFn: ({ signal }) => getCounts(signal),
  });

// - the first records of each object (preview of "Export data"): by object
//   id, an error message for the ones that couldn't be read
export const useRecordsSamples = (ids: string[], n: number) =>
  useQuery({
    queryKey: ["evol-meta", "samples", n, ...ids],
    queryFn: async ({ signal }) => {
      const entries = await Promise.all(
        ids.map(async (id) => {
          try {
            return [id, await getRecordsSample(id, n, signal)] as const;
          } catch (err) {
            return [id, { error: (err as Error).message }] as const;
          }
        }),
      );
      return Object.fromEntries(entries) as Record<
        string,
        RecordData[] | { error: string }
      >;
    },
    enabled: ids.length > 0,
    placeholderData: (prev) => prev,
  });

// - tables of the database (Designer page "Map a table")
export const useDbTables = () =>
  useQuery({
    queryKey: ["evol-meta", "db-tables"],
    queryFn: ({ signal }) => getDbTables(signal),
  });

// - model proposed for a table of the database
export const useTableModel = (table: string | null) =>
  useQuery({
    queryKey: ["evol-meta", "db-tables", table],
    queryFn: ({ signal }) => getTableModel(table!, signal),
    enabled: !!table,
    // - always the latest columns of the table
    staleTime: 0,
    gcTime: 0,
  });

// - OpenAPI spec for some objects (Designer page "OpenAPI")
export const useOpenApi = (models: string[], enabled = true) =>
  useQuery({
    queryKey: ["evol-meta", "openapi", models.join(",")],
    queryFn: ({ signal }) => getOpenApi(models, signal),
    enabled,
  });

// - library of app templates of the Setup page (admins)
export const useTemplates = (enabled = true) =>
  useQuery({
    queryKey: ["evol-meta", "templates"],
    queryFn: ({ signal }) => getTemplates(signal),
    enabled,
  });

// - create apps from templates, then reload the models (new apps)
export const useInstallTemplates = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ids,
      sampleData,
      copies = {},
      params = {},
    }: {
      ids: string[];
      sampleData: boolean;
      copies?: Record<string, { name: string; newTables: boolean }>;
      params?: Record<string, Record<string, string>>;
    }) => installTemplates(ids, sampleData, copies, params),
    onSuccess: async () => {
      try {
        setModels(((await getModelDefs()) || []).map(restToModel));
      } catch (err) {
        console.error("Could not reload the models.", err);
      }
      queryClient.invalidateQueries({ queryKey: ["evol"] });
      queryClient.invalidateQueries({ queryKey: ["evol-meta"] });
    },
  });
};
