<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logos/metamorphe-logo-dark.svg">
    <img src="assets/logos/metamorphe-logo-light.svg" alt="Metamorphe" width="432" height="66">
  </picture>
</h1>

**Your database. Any AI. Any shape.**

Describe what you want to track (contacts, to-dos, restaurants, wines, books,
anything) and Claude builds the app (database, forms, lists, charts and API)
in your own PostgreSQL. Then ask about your data ("which wines should I drink
this year?") or change the app the same way ("add a rating to my books"). Use
it from the built-in chat or any MCP client, and nothing changes until you
confirm.

## Contents

- [Why Metamorphe](#why-metamorphe)
- [Features](#features)
- [Packages](#packages)
- [Setup](#setup)
  - [1. Install](#1-install)
  - [2. Create the database](#2-create-the-database)
  - [3. Create your user](#3-create-your-user) ([Sign in with Google](#sign-in-with-google-optional))
  - [4. Start](#4-start)
  - [5. Chat in the app](#5-chat-in-the-app)
  - [6. Claude (MCP)](#6-claude-mcp)
- [REST API](#rest-api)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [UI](#ui)
- [About Evolutility](#about-evolutility)

## Why Metamorphe

- **Your data, any AI.** Self-hosted on PostgreSQL. Use it from the built-in
  chat, Claude desktop, Claude Code or any MCP client, with the same users,
  roles and permissions.
- **AI builds the whole app, not just the table.** Describe a new list and you
  get its database, forms, charts and API. Nothing changes until you confirm.
- **One model, every form.** Each app is a model that becomes a database, a
  REST API, an MCP server, a web UI and a chat. They never drift apart.

Built on [Evolutility](#about-evolutility), a metadata-driven app framework
started in 2008.

### One model instead of a code base

How much there is to write for a small business app, for example a mini CRM
with 3 objects (contacts, companies, deals), about 35 fields, a few lists of
values, 2 links between objects and a sub-list (the deals of a company):

| | With Metamorphe | From scratch (basic CRUD) |
|---|---|---|
| Models / database schema | ~450 lines (3 models) | ~150 lines (SQL) |
| API (routes, queries, validation, auth) | 0 | ~1,300 |
| UI (lists, forms, details, search, pagination) | 0 | ~2,700 |
| Tests | 0 (the engine is tested) | ~1,000 |
| **Total** | **~450 lines of data** | **~5,000 lines of code** |

About **10× less**, and what is left is a description, not code: the server
validates it, and you can change it later in the Designer. The gap is wider
than that: the Metamorphe app also has Cards, Charts, Stats, comments, tags,
favorites, imports (CSV, JSON, Google Sheets), mass update, roles and the
Designer. Matching those from scratch means writing something like the engine
itself, about 28,000 lines: **~50× more** than the models. Each new object is
~150 more lines of model, vs. ~1,500 lines of code.

For an AI, it is the difference between a few tool calls (one model, checked
right away) and hours of code across dozens of files.

*Estimates. The model sizes come from the models in this repo (about 10 lines
per field).*

> [!NOTE]
> **The name:** from the Greek *meta* (beyond) and *morphē* (form). In French, a
> *métamorphe* is a **shapeshifter**, a being that can take any form.
> Yes, there is an "e" at the end — like me, it's French. To be truly French it
> would be *métamorphe*, with an "é", but accents, package names, URLs and QWERTY
> keyboards don't get along.

See [ARCHITECTURE.md](ARCHITECTURE.md) and [METAMODEL.md](METAMODEL.md).

## Features

- **Apps from models**: List, Cards, Browse, Edit, Charts, Stats views, a REST
  API and its OpenAPI docs, all generated from the models. Change the models
  in the app (Designer), no restart.
- **Side bar sections**: apps are grouped by section; designers add, rename
  and delete sections from the menu (⋮) next to each section.
- **Favorites**: the star next to the title of a record; your favorites are
  in the app "Favorites".
- **Tags**: tag any record, click a tag for the records with it; all tags are
  in the app "Tags".
- **Comments** on any record.
- **Actions** in the menu of a record, set in the model (`actions`): ex: "Add
  to playlist" on a track, w/ a sub-menu of the playlists (see
  [METAMODEL.md](METAMODEL.md#actions)).
- **Chat**: ask Claude about your data, change it, or create apps, in the
  app (the chat button at the bottom right) or from Claude desktop and
  Claude Code (MCP). In the app, the chat knows the page you are on, can
  show lists and records, and opens forms filled in for you to review.
  Changes are only proposed until you confirm them.
- **Dashboards**: collections of graphs (models `dashboard` and
  `dashboard_graph`).
- **Soft delete** (`softDelete` on a model): deleted records are flagged and
  hidden, not removed from the database.
- **Personal information** (`pii` on a field): values are anonymized before
  they are sent to the UI (`J*** D***`).
- **Users and roles** (viewer, editor, designer, admin), and record **visibility**:
  *private* (you and admins), *team* (also editors), *public* (everyone can
  see it; editors can change it).

## Packages

| Package | What | From |
|---|---|---|
| `packages/models` | model definitions + SQL codegen | [evolutility-models](https://github.com/evoluteur/evolutility-models) |
| `packages/api` | REST API (Express + PostgreSQL) | [evolutility-server-node](https://github.com/evoluteur/evolutility-server-node) |
| `packages/ui` | React UI | [evolutility-ui-react](https://github.com/evoluteur/evolutility-ui-react) |
| `packages/core` | shared logic for the API and the MCP server | |
| `packages/mcp` | MCP server, for Claude desktop, Claude Code... | |

### Architecture

```mermaid
flowchart TB
  models[("Models<br/>stored in the database<br/>packages/models")]
  core["core<br/>CRUD, queries, charts, stats,<br/>tools for Claude"]
  api["api<br/>REST API, auth, users, roles,<br/>chat w/ Claude"]
  mcp["mcp<br/>MCP server (stdio)"]
  ui["React UI<br/>List · Cards · Edit · Charts · Designer"]
  chat["Chat (in the UI)<br/>ask for data, build apps, make charts"]
  claude["Claude API<br/>key on the server"]
  clients["Other MCP clients<br/>Claude desktop · Claude Code"]

  models --> core
  core --> api
  core --> mcp
  ui --> api
  chat --> api
  api <-- "tool calls" --> claude
  clients --> mcp
  mcp -. "creates new apps" .-> models
  api -. "creates new apps" .-> models
```

The models are the only source of truth: the REST API, the MCP tools, the
OpenAPI spec and the UI views are generated from them at runtime. `core` is
the one logic layer: the API and the MCP server both call it, so they never
drift. The chat in the UI goes through the API, which calls Claude and runs
the tools Claude asks for (the same tools as the MCP server, as the
logged-in user). Writes are proposed first and confirmed by the user. More
in [ARCHITECTURE.md](ARCHITECTURE.md).

Packages README files:

- [api](packages/api/README.md)
- [core](packages/core/README.md)
- [mcp](packages/mcp/README.md)
- [models](packages/models/README.md)
- [ui](packages/ui/README.md)

## Setup

Needs **Node.js 22.18+** and **PostgreSQL**.

### 1. Install

```bash
git clone <this repo> metamorphe
cd metamorphe
npm install
```

If `npm install` crashes with `Cannot read properties of null (reading
'edgesOut')` (an npm bug), run `npm install --legacy-peer-deps` and then
`npm install`.

### 2. Create the database

Create a PostgreSQL database `metamorphe`, owned by your database user (the
default connection is `postgres://evol:love@localhost:5434/metamorphe`, set in
`packages/shared/db-config.ts`, or with the environment variable `DATABASE_URL`):

```bash
createdb -h localhost -p 5434 -U evol metamorphe
```

Then generate the SQL and run it in order, on the database of
`packages/shared/db-config.ts` (or `DATABASE_URL` and `DB_SCHEMA`):

```bash
npm run codegen      # SQL in packages/models/dist/sql/
npm run db:create    # runs it (the latest file of each step), stops at the first error
```

The scripts are, in order: `001_create_db` (demo tables), `002_seed_data`
(demo data), `003_create_models` (tables for the models), `004_seed_models`
(the models), `005_create_evol` (sessions, and the rules of the users: roles,
unique emails). The table of the users comes from the model `user`, only used
to generate it (`onlyDB`).

**Existing database:** to update it, run `npm run db:migrate` (the scripts of
`packages/models/sql/`, `006_…` and after, in order; they can be run again),
then the codegen and `004_seed_models` again so the stored models are the new
ones: `npm run db:run -w @metamorphe/models -- dist/sql/004_seed_models_….sql`.

### 3. Create your user

```bash
npm run user:add -- you@example.com admin
# or with your name and password
npm run user:add -- you@example.com admin --name="Your Name" --password=a-long-password
```

The password is shown once. Roles: `viewer` (read), `editor` (+ edit
records), `designer` (+ edit models: Designer, templates, imports), `admin`
(+ users, admin apps, mass update).

#### Sign in with Google (optional)

In the [Google Cloud console](https://console.cloud.google.com/apis/credentials),
create an OAuth client ID of type "Web application", with the UI's url
(`http://localhost:5173`) in "Authorized JavaScript origins". Then add it to
`.env`:

```bash
GOOGLE_CLIENT_ID=1234-abc.apps.googleusercontent.com
```

The login page then shows "Sign in with Google". A Google account w/ the
email of a user logs in as that user; a new email gets a new user, role
`viewer`, w/o a password (they can't log in w/ a password until an admin sets
one). On an existing database, run the SQL `005_create_evol` again (after
`npm run codegen`) so the password can be empty.

### 4. Start

In two terminals:

```bash
npm run start:api    # REST API  → http://localhost:2000/api/v1/
                     # API docs  → http://localhost:2000/api-docs.html
npm run start:ui     # UI        → http://localhost:5173
```

### 5. Chat in the app

Put the key of the [Claude API](https://console.anthropic.com/) in a file
`.env` at the root of the repo (not committed, read by `npm run start:api`):

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

Or set it in the environment of the API: `ANTHROPIC_API_KEY=sk-ant-... npm run start:api`.

Then click the chat button at the bottom right. Claude answers as the logged-in user (its
role, the records it can see). The model is `chat.model` in
`packages/api/config.ts` (or env `CLAUDE_MODEL`).

### 6. Claude (MCP)

The MCP server lets Claude (desktop, Claude Code, any MCP client) read and
change your data, and create apps. It acts as one of your users (its role
and what it can see), and changes are only proposed until you agree. In the
Claude desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "metamorphe": {
      "command": "node",
      "args": ["/path/to/metamorphe/packages/mcp/src/server.ts"],
      "env": { "METAMORPHE_USER": "you@example.com" }
    }
  }
}
```

Or for Claude Code: `claude mcp add metamorphe -e METAMORPHE_USER=you@example.com -- node /path/to/metamorphe/packages/mcp/src/server.ts`.
See [packages/mcp/README.md](packages/mcp/README.md) for the tools.

## REST API

Every object gets the same endpoints (`GET /api/v1/todo`, `GET /api/v1/todo/12`,
`POST`, `PATCH`, `DELETE`, charts, stats, lists of values...). They are
documented at `/api-docs.html` (OpenAPI, from the models) and in
[packages/api/README.md](packages/api/README.md).

A list answers a page of records and the totals:

```js
// GET /api/v1/todo?complete=0&page=0&pageSize=20
{
  "rows": [ { "id": 3, "title": "Buy milk", ... }, ... ],
  "total": 45,     // records matching the filters and search (pagination)
  "totalAll": 340  // all the records, only w/ filters or search
}
```

Both totals count only the records the user can see. `format=csv` answers the
records only, as a CSV file.

## Configuration

| File | Main settings |
|---|---|
| `packages/shared/db-config.ts` | Database settings shared by `models` and `api`: `connectionString` (or env `DATABASE_URL`), `schema` (or env `DB_SCHEMA`), system columns (`wTimestamp`, `wWhoIs`, `wVisibility`) and the names of the created and updated date columns |
| `packages/api/config.ts` | `apiPort` (or env `PORT`), `corsOrigins` (the UI's url), `auth` (incl. `googleClientId`), `apiDesigner`, `apiInfo`, `chat`, page sizes, export sizes (`csvSize`, `jsonSize`), `uploadPath` / `uploadMaxSize`, `rateLimit` / `trustProxy` |
| `packages/models/config.ts` | Settings to generate the SQL: logs and `customFields` |
| `packages/ui/src/config.ts` | `apiPath` (the API's url), `entityRoot`, `pageSize`, `useCache` / `cacheDuration`, `locale`, `withTimestamp`, `withWhoIs`, `withVisibility`, `withComments`, `withActivity`, `withCalendar`, `networkMaxRecords`, `importMaxRows` |

`models` and `api` both import `packages/shared/db-config.ts`, so the database
and the system columns are set once: they decide which columns the tables have
and every query reads. Run the codegen again after changing them.

The UI runs in the browser and can't import that file: keep its `with...`
options (`withTimestamp`, `withWhoIs`, `withVisibility`) in line with the
`w...` ones. `withComments` is UI only: it shows the comments (stored in
`evol_comment`, no columns in the tables).

Environment variables (the settings in the files are used without them):

| Variable | Used by | |
|---|---|---|
| `DATABASE_URL` | models, api, mcp | database connection (required) |
| `DB_SCHEMA` | models, api, mcp | schema of the tables (default "morphe") |
| `PORT` | api | port of the API (default 2000) |
| `NODE_ENV` | api | "production": login cookies over HTTPS only |
| `ANTHROPIC_API_KEY` | api | chat w/ Claude in the app |
| `CLAUDE_MODEL` | api | model of the chat |
| `GOOGLE_CLIENT_ID` | api | "Sign in with Google" |
| `GITHUB_TOKEN` | api | higher GitHub rate limit (app templates, GitHub files) |
| `ALLOW_PRIVATE_URLS` | api | `true`: imports from links on the local network |
| `METAMORPHE_USER` | mcp | email of the user the MCP tools act as |
| `METAMORPHE_LOG` | mcp | `1`: logs to a file |

Users also have their own preferences in the app ("Preferences" in the user
menu): theme, records per page, and how the records of collections open.

Each package's README has the full list of options.

## Scripts

From the root:

| Script | What it does |
|---|---|
| `npm install` | installs all packages (npm workspaces) |
| `npm run codegen` | generates the database SQL (`packages/models`) |
| `npm run db:create` | runs that SQL on the database of `db-config.ts` |
| `npm run db:migrate` | runs the update scripts (`packages/models/sql/`) |
| `npm run user:add -- <email> <role>` | creates or updates a user |
| `npm run start:api` | starts the REST API (watch mode) |
| `npm run start:ui` | starts the UI (Vite dev server) |
| `npm run start:mcp` | starts the MCP server (stdio), see "Claude (MCP)" above |
| `npm run typecheck` | typechecks all packages |
| `npm test` | runs the api and ui tests |
| `npm run lint` | lints the ui |

A script of one package: `npm run <script> -w @metamorphe/<package>`
(e.g. `npm run build -w @metamorphe/ui`).

## UI

Each object can be displayed in many ways. There are sets of views for many records (List, Cards), for one record (Edit, Browse), for a handful of records (Compare).

### Views for One record

**Browse**: one record, read only, w/ its sub-lists (ex: the deals of a
company), comments, tags and the favorite star.

![Browse](assets/screenshots/one-browse.png)

**Edit**: one record in a form generated from its model (panels, required
fields, lists of values, links to other objects), checked before saving.

![Edit](assets/screenshots/one-edit.png)

### Views for Many records

**List**: the records in a table, sorted by any column, w/ search, filters
and saved selections. Check rows to handpick, delete or compare them.

![List](assets/screenshots/many-list.png)

**Cards**: the same records as cards (title, main fields, image), w/ the
same search, filters and checkboxes as the List.

![Cards](assets/screenshots/many-cards.png)

**Mass Update**: change one or more fields of many records at once (the
ones of the current filters). Admins only.

![Mass Update](assets/screenshots/many-massupdate.png)

### Views for Analytics

**Graph**: one chart (bars, pie or table) of a field, optionally split by a
second field. It can be added to a dashboard.

![Graph](assets/screenshots/analytics-graph.png)

**Charts**: a chart for each field that can be grouped (lists of values,
yes/no, numbers...). Click a bar or a slice for its records.

![Charts](assets/screenshots/analytics-charts.png)

**Stats**: the numbers of each field (count, min, max, average, total),
for all the records or the filtered ones.

![Stats](assets/screenshots/analytics-stats.png)

**Overview**: the home page of an object: links to its views, a search,
its selections and handpicked lists, its activity and a chart.

![Overview](assets/screenshots/comfort-overview.png)

**Activity**: the records of the object most viewed and last viewed.

![Activity](assets/screenshots/comfort-activity.png)

### API  

**Server start**

![API start](packages/api/@metamorphe-api.png)

**API docs** (OpenAPI / Swagger, generated from the models)

![API docs](packages/api/screenshot-swagger.png)

![API docs - try it](packages/api/screenshot-swagger-try.png)

### Models ([evolutility-models](https://github.com/evoluteur/evolutility-models))

No screenshots: models are code (see [METAMODEL.md](METAMODEL.md)).

## About Evolutility

Metamorphe is the latest step of Evolutility, a metadata-driven CRUD framework
started in 2008: the same idea — describe the application, don't code it —
rebuilt for each generation of web tools.

| Project | Stack | |
|---|---|---|
| [Evolutility-ASP.net](https://github.com/evoluteur/evolutility-asp.net) | ASP.net, SQL Server / MySQL, metadata in XML | Hosted at [SourceForge](https://sourceforge.net/projects/evolutility/) since 2008. Not maintained. |
| [evolutility-ui-jquery](https://github.com/evoluteur/evolutility-ui-jquery) | jQuery, Backbone, Bootstrap | Earlier web UI. |
| [evolutility-models](https://github.com/evoluteur/evolutility-models) | TypeScript models, SQL codegen | → `packages/models` |
| [evolutility-server-node](https://github.com/evoluteur/evolutility-server-node) | Node.js, Express, PostgreSQL | → `packages/api` |
| [evolutility-ui-react](https://github.com/evoluteur/evolutility-ui-react) | React, TypeScript | → `packages/ui` |

