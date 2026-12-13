/*!
 * @metamorphe/core :: tools.ts
 * The tools of Claude: for the MCP server (packages/mcp) and the chat of the
 * UI (packages/api, chat.ts). On core (same rules as the REST API: roles,
 * visibility, personal information, soft delete).
 *
 * Generic tools w/ the object as a parameter (not one set of tools per
 * object): new objects work right away, and the list of tools stays short.
 *
 * Writes are proposed first: w/o "confirm: true" a write tool only checks
 * the change and describes it. Claude shows it to the user, and calls the
 * tool again w/ "confirm: true" once the user agrees.
 */

import { z } from "zod";
import mm, { getModel } from "./model-manager.ts";
import list from "./list.ts";
import records from "./records.ts";
import lov from "./lov.ts";
import charts from "./charts.ts";
import stats from "./stats.ts";
import comments from "./comments.ts";
import favorites from "./favorites.ts";
import tags from "./tags.ts";
import store from "./model-store.ts";
import sqls from "./sql-select.ts";
import { CoreError } from "./errors.ts";
import { fieldInCharts } from "./dico.ts";
import { hasRole, writeRoleOf, type Role } from "./roles.ts";
import { canChangeVisibility, canSeeModel } from "./model-access.ts";
import { visibilities, viewerOf } from "./visibility.ts";
import type { Model } from "./types.ts";

// - who uses the tools (the user of the MCP server)
export interface Ctx {
  user: { id: number } | null;
  role: Role | null;
}

export interface Tool {
  name: string;
  title: string;
  description: string;
  input: z.ZodRawShape;
  // - writes: proposed first, done w/ "confirm: true"
  write?: boolean;
  run: (ctx: Ctx, args: Record<string, unknown>) => Promise<unknown>;
}

// #region ----- Helpers ------------------------------------------------

const need = (ctx: Ctx, role: Role) => {
  if (!hasRole(ctx.role, role)) {
    throw new CoreError(`Not allowed (${role} role needed).`, 403);
  }
};

// - an object w/ data (not the Designer ones), that the user can see
const modelOf = (ctx: Ctx, id: unknown): Model => {
  const m = getModel(String(id));
  if (!m || m.dataSource || !canSeeModel(viewerOf(ctx), m.id)) {
    throw new CoreError(`Unknown object: "${id}". See models_list.`, 404);
  }
  return m;
};

const as = (ctx: Ctx) => ({ user: ctx.user, role: ctx.role });

// - answer of a write that is not confirmed yet
const proposal = (action: string, details: Record<string, unknown>) => ({
  proposed: true,
  action,
  ...details,
  next: "Nothing was changed. Show this to the user, and call the tool again w/ confirm: true once they agree.",
});

const confirmArg = z
  .boolean()
  .optional()
  .describe(
    "true once the user agreed to the change (w/o it, the change is only proposed)",
  );
const objectArg = z
  .string()
  .describe('Id of the object (ex: "todo"), see models_list');
const idArg = z.union([z.string(), z.number()]).describe("Id of the record");
const filtersArg = z
  .record(z.string(), z.string())
  .optional()
  .describe(
    'Filters by field id, as in the url of a list (ex: { "category": "eq.2", "title": "ct.milk", "complete": "0" }). Operators: eq, ne, gt, lt, gte, lte, ct (contains), nct, sw (starts with), fw (finishes with), in (ex: "in.1,2"), null, nn (not null), 1 / 0 (booleans), bw (between, ex: "bw.10,20": 10 included, 20 excluded; numbers and dates), bt (between, both included, ex: "bt.10,20"). Filters on the fields of the rows of a collection (see model_describe) as "{collectionId}.{fieldId}": the records w/ at least one such row (ex: { "music_album.title": "ct.blue" }); and on the fields of the record a lov field points to as "{lovFieldId}.{fieldId}" (ex: { "wine.type": "in.1" }: the tastings of red wines)',
  );

// - the fields of a record as the user sees them (lov: "x" and "x_txt")
const describeField = (f: Model["fields"][number]) => ({
  id: f.id,
  label: f.label,
  type: f.type,
  ...(f.required ? { required: true } : {}),
  ...(f.readOnly ? { readOnly: true } : {}),
  ...(f.isArray ? { isArray: true } : {}),
  ...(f.pii ? { pii: true } : {}),
  // - can be charted (tools chart, ui_show w/ view graph)
  ...(fieldInCharts(f) && !f.pii ? { chart: true } : {}),
  ...(f.object ? { object: f.object } : {}),
  ...(Array.isArray(f.list)
    ? {
        values: (f.list as { id: unknown; text: string }[]).map((v) => ({
          id: v.id,
          text: v.text,
        })),
      }
    : {}),
  ...(f.help ? { help: f.help } : {}),
});
// #endregion

// #region ----- Tools ---------------------------------------------------

export const tools: Tool[] = [
  // - models
  {
    name: "models_list",
    title: "List the objects",
    description:
      "The objects (apps) w/ data: to-dos, contacts, restaurants... Their ids are used by the other tools.",
    input: {},
    run: async (ctx) =>
      Object.values(mm.models)
        .filter(
          (m) =>
            !m.dataSource &&
            m.active !== false &&
            canSeeModel(viewerOf(ctx), m.id),
        )
        .map((m) => ({
          id: m.id,
          label: m.label || m.title,
          record: m.name,
          world: m.world || null,
          fields: m.fields.length,
        })),
  },
  {
    name: "model_describe",
    title: "Describe an object",
    description:
      "The fields of an object (id, label, type, list of values; chart: true for the fields that can be charted) and its collections. Use the field ids in filters and values.",
    input: { object: objectArg },
    run: async (ctx, a) => {
      const m = modelOf(ctx, a.object);
      return {
        id: m.id,
        label: m.label || m.title,
        record: m.name,
        titleField: m.titleField,
        ...(m.softDelete ? { softDelete: true } : {}),
        fields: m.fields.map(describeField),
        collections: (m.collections || []).map((c) => ({
          id: c.id,
          label: c.label || c.title,
          object: c.object,
        })),
      };
    },
  },

  // - reads
  {
    name: "records_list",
    title: "List records",
    description:
      'Records of an object w/ filters, search, tag, sort and pages. Returns the total number of matching records (total; totalAll: all the records, w/ filters or search) and one page of them (lov fields come as "field" (id) and "field_txt" (label)).',
    input: {
      object: objectArg,
      filters: filtersArg,
      search: z
        .string()
        .optional()
        .describe("Text to search in the searchable fields"),
      tag: z.string().optional().describe("Only the records w/ this tag"),
      order: z
        .string()
        .optional()
        .describe(
          'Sort: "field.asc" or "field.desc" (several separated by commas)',
        ),
      page: z.number().int().min(0).optional().describe("Page (from 0)"),
      pageSize: z
        .number()
        .int()
        .min(1)
        .max(500)
        .optional()
        .describe("Records per page (default 50)"),
    },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const m = modelOf(ctx, a.object);
      const query: Record<string, unknown> = {
        ...((a.filters as object) || {}),
      };
      for (const k of ["search", "order", "page", "pageSize"]) {
        if (a[k] !== undefined) query[k] = a[k];
      }
      if (a.tag) query._tag = a.tag;
      const page = await list.getManyPage({
        entity: m.id,
        query,
        ...as(ctx),
      });
      return {
        total: page.total,
        ...(page.totalAll !== undefined ? { totalAll: page.totalAll } : {}),
        count: page.rows.length,
        records: page.rows,
      };
    },
  },
  {
    name: "record_get",
    title: "Get a record",
    description: "One record w/ all its fields and its collections.",
    input: { object: objectArg, id: idArg },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const m = modelOf(ctx, a.object);
      const r = await records.getOne({
        entity: m.id,
        id: String(a.id),
        ...as(ctx),
      });
      if (!r) throw new CoreError("Record not found (or not allowed).", 404);
      return r;
    },
  },
  {
    name: "field_values",
    title: "Values of a field",
    description:
      "The possible values of a list field (lov) w/ their ids, to use in filters and values.",
    input: {
      object: objectArg,
      field: z.string().describe("Id of the field"),
      search: z.string().optional(),
    },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const m = modelOf(ctx, a.object);
      return lov.lovOne({
        entity: m.id,
        field: String(a.field),
        search: a.search as string | undefined,
        ...as(ctx),
      });
    },
  },
  {
    name: "chart",
    title: "Chart data",
    description:
      'Number of records by value of a field w/ chart: true in model_describe, w/ the same filters as records_list. Rows: { id, label, value, from?, to? }; numbers w/ many values and dates: ranges (from included, to excluded; filter them w/ "bw.from,to"); lists w/ many values and text: the 10 most frequent values, the rest as id "_other". by: the counts split by the values of a second field (rows w/ by_id, by_label).',

    input: {
      object: objectArg,
      field: z.string().describe("Id of the field"),
      by: z
        .string()
        .optional()
        .describe(
          "Id of a second field (a list of values w/ one value, or a boolean) to split the counts by",
        ),
      filters: filtersArg,
      search: z.string().optional(),
    },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const m = modelOf(ctx, a.object);
      const query: Record<string, unknown> = {
        ...((a.filters as object) || {}),
      };
      if (a.search) query.search = a.search;
      if (a.by) query._by = a.by;
      return charts.getChart({
        entity: m.id,
        field: String(a.field),
        query,
        ...as(ctx),
      });
    },
  },
  {
    name: "stats",
    title: "Stats of an object",
    description:
      "Number of records, and per field: min, max, average, sum, empty values...",
    input: { object: objectArg },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      return stats.getStats({ entity: modelOf(ctx, a.object).id, ...as(ctx) });
    },
  },

  // - writes (proposed, then confirmed)
  {
    name: "record_create",
    title: "Create a record",
    description:
      "Add a record (values by field id; lov fields take the id of the value, see field_values).",
    write: true,
    input: {
      object: objectArg,
      values: z.record(z.string(), z.unknown()).describe("Values by field id"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      const m = modelOf(ctx, a.object);
      need(ctx, writeRoleOf(m.id));
      const values = (a.values || {}) as Record<string, unknown>;
      const q = sqls.namedValues(m, values, "insert", ctx.user?.id ?? null);
      if (q.invalids) {
        throw new CoreError("Invalid record", 400, q.invalids);
      }
      if (!a.confirm) {
        return proposal("create", { object: m.id, values });
      }
      return records.insertOne({ entity: m.id, body: values, ...as(ctx) });
    },
  },
  {
    name: "record_update",
    title: "Update a record",
    description: "Change fields of a record (values by field id).",
    write: true,
    input: {
      object: objectArg,
      id: idArg,
      values: z
        .record(z.string(), z.unknown())
        .describe("New values by field id"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      const m = modelOf(ctx, a.object);
      need(ctx, writeRoleOf(m.id));
      const id = String(a.id);
      const values = (a.values || {}) as Record<string, unknown>;
      if (!a.confirm) {
        const current = await records.getOne({
          entity: m.id,
          id,
          shallow: true,
          ...as(ctx),
        });
        if (!current)
          throw new CoreError("Record not found (or not allowed).", 404);
        const q = sqls.namedValues(m, values, "update", ctx.user?.id ?? null);
        if (q.invalids) throw new CoreError("Invalid record", 400, q.invalids);
        const changes = Object.fromEntries(
          Object.entries(values).map(([k, v]) => [
            k,
            { from: current[k] ?? null, to: v },
          ]),
        );
        return proposal("update", { object: m.id, id, changes });
      }
      return records.updateOne({ entity: m.id, id, body: values, ...as(ctx) });
    },
  },
  {
    name: "record_delete",
    title: "Delete records",
    description: "Delete one or more records.",
    write: true,
    input: {
      object: objectArg,
      ids: z.array(idArg).min(1).describe("Ids of the records"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      const m = modelOf(ctx, a.object);
      need(ctx, writeRoleOf(m.id));
      const ids = (a.ids as unknown[]).map(String);
      if (!a.confirm) {
        const found = await Promise.all(
          ids.map((id) =>
            records.getOne({ entity: m.id, id, shallow: true, ...as(ctx) }),
          ),
        );
        const tf = m.titleField || m.fields[0]?.id;
        return proposal("delete", {
          object: m.id,
          records: ids.map((id, i) =>
            found[i]
              ? { id, title: found[i]![tf] ?? null }
              : { id, notFound: true },
          ),
          ...(m.softDelete ? { softDelete: true } : {}),
        });
      }
      return records.deleteRecords({
        entity: m.id,
        id: ids.join(","),
        ...as(ctx),
      });
    },
  },

  // - comments, tags, favorites
  {
    name: "comments_list",
    title: "Comments of a record",
    description: "The comments of a record, oldest first.",
    input: { object: objectArg, id: idArg },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      return comments.getComments({
        entity: modelOf(ctx, a.object).id,
        id: String(a.id),
        ...as(ctx),
      });
    },
  },
  {
    name: "comment_add",
    title: "Comment on a record",
    description: "Add a comment to a record.",
    write: true,
    input: {
      object: objectArg,
      id: idArg,
      text: z.string().min(1),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const entity = modelOf(ctx, a.object).id;
      if (!a.confirm) {
        return proposal("comment", {
          object: entity,
          id: String(a.id),
          text: a.text,
        });
      }
      return comments.addComment({
        entity,
        id: String(a.id),
        body: { body: a.text },
        ...as(ctx),
      });
    },
  },
  {
    name: "tags_list",
    title: "Tags",
    description:
      "The tags of a record (w/ id), or of the whole object w/ their number of records (w/o id).",
    input: { object: objectArg, id: idArg.optional() },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const entity = modelOf(ctx, a.object).id;
      return a.id === undefined
        ? tags.getEntityTags({ entity, ...as(ctx) })
        : tags.getTags({ entity, id: String(a.id), ...as(ctx) });
    },
  },
  {
    name: "tag_set",
    title: "Tag a record",
    description: "Add a tag to a record, or remove it.",
    write: true,
    input: {
      object: objectArg,
      id: idArg,
      name: z.string().min(1).describe("The tag"),
      remove: z.boolean().optional().describe("true to remove the tag"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      need(ctx, "editor");
      const entity = modelOf(ctx, a.object).id;
      const req = {
        entity,
        id: String(a.id),
        name: String(a.name),
        ...as(ctx),
      };
      if (!a.confirm) {
        return proposal(a.remove ? "untag" : "tag", {
          object: entity,
          id: req.id,
          tag: req.name,
        });
      }
      return a.remove
        ? tags.removeTag(req)
        : tags.addTag({ ...req, body: { name: req.name } });
    },
  },
  {
    name: "favorite_set",
    title: "Favorite",
    description: "Add a record to the favorites of the user, or remove it.",
    write: true,
    input: {
      object: objectArg,
      id: idArg,
      favorite: z.boolean().describe("true to add, false to remove"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const req = {
        entity: modelOf(ctx, a.object).id,
        id: String(a.id),
        ...as(ctx),
      };
      if (!a.confirm) {
        return proposal(a.favorite ? "favorite" : "unfavorite", {
          object: req.entity,
          id: req.id,
        });
      }
      return a.favorite
        ? favorites.addFavorite(req)
        : favorites.removeFavorite(req);
    },
  },

  // - models (admins)
  {
    name: "model_get",
    title: "Get a model",
    description:
      "The whole model of an object, as stored (JSON), w/ its version.",
    input: { object: objectArg },
    run: async (ctx, a) => {
      need(ctx, "viewer");
      const m = await store.getStoredModel(String(a.object), viewerOf(ctx));
      if (!m) throw new CoreError(`Model not found: "${a.object}".`, 404);
      return m;
    },
  },
  {
    name: "model_save",
    title: "Create or change a model",
    description:
      "Create an object (an app) or change one, from its whole model (see model_get and the metamodel). Saving creates or changes its table (nothing is dropped). W/o confirm: checks the model and lists the changes to the database.",
    write: true,
    input: {
      model: z
        .record(z.string(), z.unknown())
        .describe("The whole model (JSON)"),
      create: z.boolean().optional().describe("true for a new object"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      need(ctx, "designer");
      const model = a.model as Record<string, unknown>;
      const r = await store.saveModel(model, {
        create: !!a.create,
        id: a.create ? undefined : String(model.id),
        version: model._version as number | undefined,
        dryRun: !a.confirm,
        viewer: viewerOf(ctx),
      });
      const out = {
        id: r.model.id,
        version: r.version,
        sql: r.sql,
        warnings: r.warnings,
      };
      return a.confirm
        ? { saved: true, ...out }
        : proposal(a.create ? "create model" : "change model", out);
    },
  },
  {
    name: "model_visibility",
    title: "Share an app or not",
    description:
      "Who can see an object (an app): private (its owner and admins), managed (+ designers) or public (everyone). Only its owner or an admin can change it. W/o confirm: checks and describes the change.",
    write: true,
    input: {
      object: objectArg,
      visibility: z.enum(visibilities).describe("Who can see the app"),
      confirm: confirmArg,
    },
    run: async (ctx, a) => {
      need(ctx, "designer");
      const m = modelOf(ctx, a.object);
      if (!canChangeVisibility(viewerOf(ctx), m.id)) {
        throw new CoreError(
          "Only the owner of the app or an admin can change its visibility.",
          403,
        );
      }
      if (!a.confirm) {
        return proposal("change app visibility", {
          object: m.id,
          visibility: a.visibility,
        });
      }
      const r = await store.setModelVisibility(
        m.id,
        a.visibility,
        viewerOf(ctx),
      );
      return { saved: true, ...r };
    },
  },
];
// #endregion

export const toolsByName: Record<string, Tool> = Object.fromEntries(
  tools.map((t) => [t.name, t]),
);

// - run a tool: its result, or its error (CoreError: message, invalid fields)
export async function runTool(
  ctx: Ctx,
  name: string,
  args: Record<string, unknown>,
) {
  const t = toolsByName[name];
  if (!t) throw new CoreError(`Unknown tool: "${name}".`, 404);
  return t.run(ctx, args || {});
}

// - the tools for the Claude API (JSON Schema of their input)
export const toolsForClaude = () =>
  tools.map((t) => {
    const { $schema: _s, ...schema } = z.toJSONSchema(
      z.object(t.input),
    ) as Record<string, unknown>;
    return { name: t.name, description: t.description, input_schema: schema };
  });

export default { tools, toolsByName, runTool, toolsForClaude };
