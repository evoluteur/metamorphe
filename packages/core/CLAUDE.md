# CLAUDE.md — metamorphe/core

The logic shared by the REST API (`packages/api`) and the MCP server
(`packages/mcp`, planned): models, SQL, rules (visibility, pii, soft delete)
and data operations. **No Express here**: no `req` / `res`. Functions take
what they need (a `viewer` = `{ id, role }`, a body, a query) and return data
or throw.

Being moved from `packages/api` step by step (plan: whiteboard
https://claude.ai/artifact/MnQq5CKpXAwVcyYCSTfdvH). The API's answers must
not change: the UI depends on them (`ui/src/dao/mapping.ts`).

## Commands

| Task | Command |
|---|---|
| Tests | `npm test` (`node --test "test/**/*.test.ts"`, no database needed) |
| Typecheck | `npm run typecheck` |

## Runtime shape

Same as `packages/api`: ESM, TypeScript run by Node (type stripping, no
build), imports w/ the `.ts` extension. Other packages import it by path:
`import config from "@metamorphe/core/config"` (`exports`: `./*` →
`./src/*.ts`).

## Config

`src/config.ts` is **one object for the process**: the API adds its settings
to it (`packages/api/config.ts`, `Object.assign`), so core reads the values
set there. Never copy it.

## Contents (`src/`)

```
config.ts         settings (one object, see above)
types.ts          metamodel types (Model, Field, Collection)
roles.ts          viewer < editor < admin, hasRole()
db.ts             database connection (pg-promise), promiseQuery
logger.ts         logs (pino), created at the first log
dico.ts           field types + field predicates + systemFields
model-manager.ts  loads + prepares models, getModel(), setModel() (hot reload)
model-validate.ts checks and normalizes a model
model-schema.ts   JSON Schema of the metamodel (Designer)
layout.ts         layout of the Browse and Edit views (panels, fields width), upgrade of older models (groups, fields width)
ddl.ts            SQL to create / change the tables of a model (never drops)
visibility.ts     who can see / change a record (private, managed, public)
model-access.ts   who can see an app (owner + visibility of evol_model, in memory), sqlHiddenObjects
pii.ts            anonymizes personal information
soft-delete.ts    deleted records flagged, not removed
sql-select.ts     SELECT / SET clause builders, namedValues(m, body, action, userId), ORDER BY, LOV joins
errors.ts         CoreError (message, status, invalids): the API answers it w/ sendError()
records.ts        getOne (w/ collections), getCollection, insertOne, updateOne, deleteRecords
mass-update.ts    change fields of the records matching filters (dryRun, preview)
model-store.ts    models stored in evol_model: load, list, history, save (validate, DDL, reload), delete
meta-records.ts   records of the Designer models (object, field): mapping and queries
users.ts          users (evol_user): scrypt passwords, upsertUser, findUserByEmail
user-store.ts     list, create, update, delete users (admin screen)
tools.ts          the tools of Claude (MCP server and chat): zod input, run(ctx, args), proposed writes
list.ts           getMany: filters, search, tag, sort, pagination (+ csvHeader)
lov.ts            lists of values
charts.ts         chart data (count grouped by field value)
stats.ts          per-field aggregations
comments.ts       comments on records (shared table evol_comment)
favorites.ts      favorites of each user (evol_favorite)
tags.ts           tags on records (evol_tag), lists filtered by tag
```

Tests (`test/`) use the models in `test/fixtures/models/` (the API's tests
use them too). Values in SQL are always parameters; identifiers come from
the models only.
