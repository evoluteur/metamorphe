# Metamorphe — Architecture

> Status: `models`, `core`, `api`, `mcp` (stdio), `ui` and the chat in the UI
> are built. Planned: streaming answers, chat history.

Metamorphe — **your database, any AI, any shape** — is the next
generation of [Evolutility](https://github.com/evoluteur/evolutility-ui-react): one monorepo where
**models** (metadata) generate every interface — a REST API, an MCP server, a
React UI, and a chat with Claude.

*Métamorphe* (French): a shapeshifter. The same models take many forms.

Whiteboard: https://claude.ai/artifact/MXBXj2cCH1Gvu6M9Fb8wVE

## Overview

```
                 models (in DB)
                       │
                     core            shared CRUD / query / chart / stats logic, tools
                       │
          ┌────────────┴────────────┐
      api (REST)                mcp (stdio)
      ▲        ▲                    ▲
  React UI   Claude API      Claude desktop, Claude Code,
  + Chat     (tool calls)    other MCP clients
```

The chat in the UI goes through the API: it calls Claude, and runs the
tools Claude asks for (`core/tools.ts`, the same ones as the MCP server).

- **One source of truth:** the models. REST endpoints, MCP tools, the OpenAPI
  spec and the UI views are all generated from them at runtime.
- **One logic layer:** `core`. REST and MCP both call it, so they never drift.

## Packages

```
metamorphe/
  packages/
    models/   model definitions, validation, codegen (SQL, seed data)   ← evolutility-models
    core/     shared CRUD, query, lov, chart, stats logic + types
    api/      REST API (Express), auth, users, roles                     ← evolutility-server-node
    mcp/      MCP server: data tools + metadata tools
    ui/       React app: List, Cards, Edit, Charts, Stats, Designer, Chat ← evolutility-ui-react
    shared/   database settings (db-config.ts), used by models and core
```

npm workspaces (`shared` is not one, it is imported by path), TypeScript
everywhere, one `tsconfig` per package.

## Models

- Stored in the database (`evol_model`, history in `evol_model_history`).
- Written in `packages/models`, which generates the SQL to create tables and
  store the models.
- Changed at runtime by the Designer (UI) or by Claude (MCP metadata tools).
  The Designer is itself model-driven: models `object` and `field`
  (`dataSource`) whose records are the models, edited w/ the standard views.
  Saving validates, updates tables (never drops), and hot-reloads: routes,
  OpenAPI spec and MCP tools follow right away.

## MCP server

A second interface to the same models, next to REST.

**Data tools** — generic, w/ the object as a parameter (not one set per
model: new objects work right away, and the list of tools stays short):
`records_list`, `record_get`, `field_values`, `chart`, `stats`,
`record_create`, `record_update`, `record_delete`, `comments_list`,
`comment_add`, `tags_list`, `tag_set`, `favorite_set`.

**Metadata tools:**
`models_list`, `model_describe`, `model_get`, `model_save` and
`model_visibility` (designers)
— this is how a new application is created from chat.

**Rules:**
- Writes go through a *propose* step: w/o `confirm: true` a write tool only
  checks the change and describes it; Claude shows it, the user agrees, and
  Claude calls again w/ `confirm: true`.
- Same users, roles and permissions as the REST API.
- Tools call `core`, never SQL directly.

## Chat (in the UI)

Ask for any data, create applications, make graphs of any object.

1. The UI sends the conversation to `api` (`POST /chat`). The Claude API key
   stays there. Nothing is stored: the conversation lives in the browser.
2. `api` calls the Claude API with the MCP tools (`core/tools.ts`, in the
   same process, as the logged-in user).
3. Claude calls the tools it needs (e.g. "restaurants by cuisine" → `chart`).
4. Tools return **structured data**, not images. The UI renders charts with its
   existing Charts components and links to the matching List / Edit / Charts view.
5. Proposed writes show as a confirmation card in the chat.

The same MCP server also works from Claude desktop, Claude Code, or any MCP client.

## Carried over from Evolutility

- REST response shapes (lov fields as `x`, `x_txt`, `x_icon`; `collections`
  nested in `getOne`). Lists answer `{ rows, total, totalAll }` (total:
  matching the filters, for the pagination; totalAll: all the records, only
  w/ filters). The UI translates them in one place (`dao/mapping.ts`,
  `dao/dao.ts`).
- Values always parameterized in SQL; identifiers come only from models.
- `f.id` is the API name, `f.column` the DB column.
- CORS `Access-Control-Allow-Methods` kept in sync with the routes.

## Open questions

- npm scope: `@metamorphe/*` (`@metamorphe/api`, `@metamorphe/ui`, …) (the bare `metamorphe` name is taken on npm).
- Monorepo tool: plain workspaces vs Turborepo / Nx.
- MCP transport: stdio (local) only, or also HTTP (remote).
- Chat history: stored in DB per user, or not at all.
