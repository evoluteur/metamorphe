# @metamorphe/api

Part of [Metamorphe](../../README.md). For the setup, see the main README.

**Framework for building REST endpoints for CRUD with models rather than code**

@metamorphe/api provides a set of generic model-driven [REST endpoints](#API) for CRUD (Create, Read, Update, Delete) and simple charts on objects of different structures.

![Server start](./@metamorphe-api.png)

Stack: TypeScript with Node.js, Express, and PostgreSQL.

## Table of Contents

1. [Start](#Start)
2. [Configuration](#Configuration)
3. [Models](#Models)
4. [REST API](#API): [Get](#API_Get) - [Update](#API_Update) - [Charts](#API_Charts) - [More](#API_Extras)
5. [Users and Login](#Auth)
6. [API Documentation](#APIDocs)
7. [Rate Limiting](#RateLimit)
8. [License](#License)

<a name="Start"></a>
## Start

The database, the models and the first user are set up from the root of the
repo (see the [main README](../../README.md#setup)). Then:

```bash
npm run start:api    # from the root
```

The server loads the models from the database when it starts.

To stop the server, use Ctrl+C (or send it a `SIGTERM`, as process managers and containers do): it stops accepting requests, finishes the ones in progress, closes its connections to the database, and exits. Requests still running after 10 seconds are cut off.

URLs on localhost:

- REST API: [http://localhost:2000/api/v1/](http://localhost:2000/api/v1/)
- API Docs: [http://localhost:2000/api-docs.html](http://localhost:2000/api-docs.html)

<a name="Configuration"></a>
## Configuration

Configuration options are set in the file [config.ts](config.ts).

| Option            | Description                             |
|-------------------|-----------------------------------------|
| apiPath           | Path for REST API (i.e.: "/api/v1/").   |
| apiPort           | Port for REST API (i.e.: 2000).         |
| pageSize          | Number of rows per page in pagination (default = 50).|
| maxPageSize       | Largest page size a client can request with "pageSize" (default = 1000).|
| lovSize           | Maximum number of values allowed for form dropdowns (default = 100). |
| csvSize           | Maximum number of rows in CSV export (`10000` in config.ts, `1000` if not set).|
| jsonSize          | Maximum number of rows in JSON export ("?format=json": all the fields, no pages). `10000` in config.ts, `1000` if not set. |
| csvHeader         | Use field ids or labels as CSV column headers. |
| uploadPath        | Folder for pictures and document uploads, as an absolute path. Default: `packages/ui/public/img/`, found from the place of config.ts (the same wherever the API is started from). The UI reads the files at its `filesUrl` ("/img/"). |
| uploadMaxSize     | Maximum size of uploaded files in bytes (default: 2MB). |
| uploadExtensions  | Allowed file extensions for uploads (default: common image and document types, no SVG or HTML). |
| logToConsole      | Log SQL and errors to console.|
| logToFile         | Log SQL and errors to a file. Log files are named like "evol-2019-09-15.log". |
| apiInfo           | Enables the [discovery](#discovery) endpoints ("GET /": the objects and the urls of their endpoints). Default: `true`. |
| schemaQueries     | Enables endpoints to query for lists of tables and columns in the database schema. |
| apiDesigner       | Enables editing models through the API (POST, PUT, DELETE on [/meta/models](#API_Models)). Saving a model can add tables and columns to the database. Default: `true`. |
| rateLimit         | Maximum number of API requests per IP per 15-minute window. Set to `0` to disable. Default: `500`. |
| trustProxy        | Set to `true` when running behind a reverse proxy (nginx, Heroku, etc.) so the real client IP is used for rate limiting instead of the proxy's IP. Default: `false`. |
| corsOrigins       | Web sites allowed to call the API from a browser (the url of the UI), with their login cookie. Writes from other sites are refused. Default: `["http://localhost:5173"]`. |
| chat              | Chat w/ Claude in the UI: `model` (env `CLAUDE_MODEL`, default `claude-sonnet-5-5`), `maxTokens`, `maxTurns` (calls to Claude per message), `maxMessages`. The key is read from the environment only: `ANTHROPIC_API_KEY`. |
| auth.enabled      | Require a [login](#Auth). Default: `true`. |
| auth.anonymousRole | Role of visitors who are not logged in: `null` (login required), `"viewer"` for a public read-only site, or `"editor"`, `"designer"`, `"admin"`. Default: `null`. |
| auth.sessionDays  | Number of days before having to log in again. Default: `7`. |
| auth.cookieSecure | Send the login cookie over HTTPS only. Default: `true` when `NODE_ENV` is "production". |
| auth.cookieSameSite | `"Strict"` when the UI and the API are on the same site (default), `"None"` (with HTTPS) when they are on different sites. |
| auth.cookieName   | Name of the login cookie (optional). |
| auth.googleClientId | OAuth client ID for "Sign in with Google" (Google Cloud console, "Web application"), or env `GOOGLE_CLIENT_ID`. `null`: no Google login. New users who sign in with Google get the role "viewer". |

The other options of `packages/core` (page sizes, logs, auth) can be changed here: the API's values are the ones used.

The database and the system columns are set in [packages/shared/db-config.ts](../shared/db-config.ts), shared with `packages/models` (run `npm run codegen` again after changing them):

| Option            | Description                             |
|-------------------|-----------------------------------------|
| connectionString  | DB connection string (i.e.: "postgres://evol:love@localhost:5434/metamorphe"). |
| schema            | DB schema name (i.e.: "morphe").|
| wTimestamp        | Timestamp columns w/ date of record creation and last update. |
| wWhoIs            | "Who-is" columns "created_by" and "updated_by", set to the logged-in user when records are created and updated (values sent by clients are ignored). Reading one record also returns the users' names ("created_by_txt", "updated_by_txt"). The tables need these columns: databases created w/ [@metamorphe/models](../models/README.md) have them; for older tables run `ALTER TABLE ... ADD COLUMN created_by integer, ADD COLUMN updated_by integer;`, or set `wWhoIs: false`. Default: `true`. |
| wVisibility       | "visibility" column of the records: private (only the owner), managed (the owner and editors), or public (everyone). Needs `wWhoIs` (the owner is "created_by"). Default: `true`. |
| createdDateColumn | Column containing created date (default "created_at"). |
| updatedDateColumn | Column containing last update date (default "updated_at"). |

Environment variables (`DATABASE_URL`, `PORT`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`...): see [Configuration](../../README.md#configuration) in the main README.

<a name="Models"></a>
## Models

To be accessible by the REST API, each database table must be described in a model.
Models contain the name of the driving table and the list of fields/columns present in the API.

The server loads the models from the database when it starts. They can be edited through the [Models API](#API_Models), in the Designer of the UI, or by Claude (chat and MCP), and changes apply right away, without restarting the server.

The properties of objects, fields and collections, and where models are stored, are described in [METAMODEL.md](../../METAMODEL.md).

<a name="API"></a>
## REST API

The API provides a generic RESTful API for CRUD (Create, Read, Update, Delete) and more. It is inspired by [PostgREST](http://postgrest.com).

- [Get](#API_Get)
- [Update](#API_Update)
- [Charts](#API_Charts)
- [More](#API_Extras)

When running the API locally, the base url is
[http://localhost:2000/api/v1/](http://localhost:2000/api/v1/).

<a name="API_Get"></a>
### Requesting Information

#### Get One

Gets a specific record by ID.

```
GET /{model.id}/{id}

GET /todo/12
```

By default this endpoint returns nested collections with the record. To reduce response size, collections can be omitted by using the parameter "shallow".

```
GET /{model.id}/{id}?shallow=1

GET /todo/12?shallow=1
```

#### Get Some

Gets several records by id (100 at most).

```
GET /{model.id}/details?ids={id1},{id2},{id3}

GET /todo/details?ids=1,4,7
```

#### Get Many

Gets a list of records: a page of records and the totals.

```
GET /{model.id}

GET /todo
```

```json
{
  "rows": [{ "id": 3, "title": "Buy milk" }],
  "total": 45,
  "totalAll": 340
}
```

- `total`: the number of records matching the filters and search (before
  pagination), also given for a page after the last one.
- `totalAll`: the number of all the records, only with filters or search.

Both count only the records the user can see (visibility, soft delete).
With `format=csv`, the answer is the records only.

<a name="Filtering"></a>
#### Filtering

You can filter result rows by adding conditions on fields; each condition is a query string parameter.

```
GET /{model.id}?{field.id}={operator}.{value}

GET /todo?title=sw.a
GET /todo?priority=in.1,2,3
```

Adding multiple parameters conjoins the conditions:

```
GET /todo?complete=0&duedate=lt.2018-12-24
```

For each field a sub-set of the operators below will be supported by the API (depending on field types).

| Operator     | Meaning                 | Example                      |
|--------------|-------------------------|------------------------------|
| eq           | equals                  | /todo?category=eq.1          |
| gt           | greater than            | /todo?duedate=gt.2026-01-15  |
| lt           | less than               | /todo?duedate=lt.2026-01-15  |
| gte          | greater than or equal   | /todo?duedate=gte.2026-01-15 |
| lte          | less than or equal      | /todo?duedate=lte.2026-01-15 |
| ct           | contains                | /todo?title=ct.e             |
| sw           | starts with             | /todo?title=sw.a             |
| fw           | ends with               | /todo?title=fw.z             |
| in           | one of a list of values | /todo?priority=in.1,2,3      |
| 0            | is false or null        | /todo?complete=0             |
| 1            | is true                 | /todo?complete=1             |
| null         | is null                 | /todo?category=null          |
| nn           | is not null             | /todo?category=nn            |
| bw           | between (from included, to excluded; numbers and dates) | /todo?duedate=bw.2026-01-01,2026-02-01 |
| bt           | between (both included; numbers and dates)              | /wine?price=bt.10,20                    |

Any of several groups of conditions (OR): `_any` is a JSON list of groups,
each one w/ the conditions of a query string (all of them, AND). At most 20
groups. Other parameters still apply to all the rows (AND).

```
GET /todo?_any=[{"category":"in.1","complete":"0"},{"priority":"in.3"}]
```

(URL-encoded in practice.) The UI uses it to apply several selections w/ OR.

#### Searching

You can search for a specific string across multiple fields at once with the "search" parameter. The list of fields to be searched is specified with "searchFields" in the model (if unspecified, the fields flagged with "inSearch" are used, or the text fields flagged with "inMany" when there are none).

```
GET /{model.id}?search={value}

GET /todo?search=translation
```

#### Ordering

The reserved word "order" reorders the response rows. It uses a comma-separated list of fields and directions:

```
GET /{model.id}?order={field.id}.{asc/desc}

GET /todo?order=priority.desc,title.asc
```
If no direction is specified, it defaults to ascending order:
```
GET /todo?order=duedate
```

#### Limiting and Pagination

The reserved words "page" and "pageSize" limit the response rows. "pageSize" is capped at maxPageSize in config.ts.

```
GET /{model.id}?page={pageindex}&pageSize={pagesize}

GET /todo?page=0&pageSize=50
```

#### Formatting

By default all APIs return data in JSON format. Add `format=csv` to export data as CSV (Excel-compatible), or `format=json` for all the fields of the records, without pages (up to `jsonSize`).

```
GET /{model.id}?format=csv

GET /todo?format=csv
GET /todo?format=json
```

<a name="API_Update"></a>
### Updating Data

#### Record creation

To create a row in a database table post a JSON object whose keys are the names of the columns you would like to create. Missing keys will be set to default values when applicable.

```
POST {model.id} {data}

POST /todo
{ title: 'Finish testing', priority: 2}
```

Even though it is a POST, the request also returns the newly created record, saving a round-trip.

#### Bulk insert

To create many records in one request (ex: import of a CSV), post them in a list (at most 1000 per request).

```
POST /{model.id}/bulk { records: [{data}, ...] }

POST /todo/bulk
{ records: [{ title: 'Finish testing', priority: 2 }, { title: 'Ship it', priority: 1 }] }
```

The valid records are inserted; the others don't stop them and are listed in `errors`, w/ their position in the list (`row`, from 1):

```json
{ "inserted": 1, "errors": [{ "row": 2, "message": "Invalid record", "invalids": [...] }] }
```

#### Update

PATCH or PUT can be used to update specific records.

```
PATCH /{model.id}/{id} {data}

PATCH /todo/5
{ title: 'Finish testing', priority: 2}
```

```
PUT /{model.id}/{id} {data}

PUT /todo/5
{ title: 'Finish testing', priority: 2}
```

Note: The request returns the updated record, saving a round-trip.

#### Mass update

Changes one or several fields of all the records matching the filters and search (same query string as the list). Needs the admin role.

```
POST /{model.id}/massupdate?{filters} { changes: [{ field, op, value, value2 }], dryRun, preview }

POST /todo/massupdate?category=eq.2
{ "changes": [
    { "field": "title", "op": "upper" },
    { "field": "duedate", "op": "shiftDays", "value": 7 }
] }
```

A field can only be changed once per request. A single change can also be sent as `{ "field": "title", "op": "upper" }`.

The request returns `{ "count": 12 }`, the number of records changed. With `"dryRun": true` nothing is changed and `count` is the number of records which would be. With `"preview": true` nothing is changed and the first 10 records are returned with the current and new value of each change: `{ "rows": [{ "id", "title", "values": [{ "current", "proposed" }] }] }` (`proposed` is null for a change which is not complete yet).

| Field type | Operations (`op`) |
|---|---|
| any | `set` (`value`), `clear` (not for required fields) |
| text | `upper`, `lower`, `capitalize`, `trim`, `prefix` and `suffix` (`value`), `replace` (`value` is replaced by `value2`) |
| integer, decimal, money | `add` and `multiply` (`value`), `round` (`value` = number of decimals) |
| boolean | `set` (`value` true or false), `toggle` |
| date | `shiftDays` (`value` = number of days, can be negative) |

Fields of type json, list, image, and read-only fields can't be changed.

#### Comments

Any record can have comments, stored in the table `evol_comment` (model `comment`). Whoever can see a record can read and add comments on it. Adding needs a logged-in user. Authors can edit their own comments (they are then flagged with `edited_at`), authors and admins can delete them.

```
GET    /{model.id}/{id}/comments
POST   /{model.id}/{id}/comments        { "body": "..." }
PATCH  /{model.id}/{id}/comments/{cid} { "body": "..." }
DELETE /{model.id}/{id}/comments/{cid}
```

Comments are returned oldest first as `{ id, body, created_at, edited_at, created_by, author, can_edit, can_delete }`. Max length is 2000 characters.

#### Favorites

Each user can flag records of any model as favorite, stored in the table `evol_favorite` (model `favorite`: `entity`, `record_id` and the `title` of the record when it was added). Whoever can see a record can make it a favorite (viewers included, logged-in).

```
GET    /{model.id}/{id}/favorite
POST   /{model.id}/{id}/favorite
DELETE /{model.id}/{id}/favorite
```

They answer `{ "favorite": true }` or `{ "favorite": false }`. Favorites are private: the list of the model (`GET /favorite`) gives the favorites of the user (all of them for admins). The favorites of deleted records are deleted too.

#### Chat

The chat of the UI: Claude answers from the data w/ the same tools as the MCP server (`packages/core/src/tools.ts`), as the logged-in user (its role, the records it can see). Writes are only proposed until the user agrees. Nothing is stored: the UI sends the whole conversation and gets it back w/ the answer.

```
POST /chat   { "messages": [{ "role": "user", "content": "How many to-dos are late?" }] }
```

Answers `{ "messages": [...] }`: the conversation in the format of the Claude API (text, `tool_use` and `tool_result` blocks). Set the key of the Claude API in the environment of the server: `ANTHROPIC_API_KEY` (without it: 503). The model is `config.chat.model` (env `CLAUDE_MODEL`, default `claude-sonnet-5-5`); `maxTurns` limits the calls to Claude per message.

#### Tags

Records of any model can have tags, stored in the table `evol_tag` (model `tag`: `entity`, `record_id`, `name`). Whoever can see a record can read its tags, whoever can change it (editors) can add or remove them. Tags are not case sensitive (once per record), 50 characters max.

```
GET    /{model.id}/tags                  tags of the model w/ their number of records
GET    /{model.id}/{id}/tags
POST   /{model.id}/{id}/tags             { "name": "urgent" }
DELETE /{model.id}/{id}/tags/{name}
```

The tags of a record are returned as a sorted list of names (`["home", "urgent"]`), also after adding or removing one. `GET /{model.id}/tags` returns `[{ "name": "urgent", "count": 3 }]`.

Lists (and charts, mass update) are filtered by tag with `_tag`:

```
GET /todo?_tag=urgent
```

#### Deletion

Simply use the DELETE verb with the id of the record to remove.

```
DELETE /{model.id}/{id}

DELETE /todo/5
```

To delete multiple records at once, pass multiple ids (separated by commas).

```
DELETE /{model.id}/{id1},{id2},{id3}

DELETE /todo/5,7,12
```

With `softDelete: true` on the model, the records are not removed: their column `deleted_at` is set and they are no longer returned (lists, records, charts, stats, lists of values, collections, comments). Their comments are kept.

<a name="API_Extras"></a>
### Extra endpoints

In addition to CRUD, The API provides endpoints for charts, lists of values, file upload, and API discovery.

#### Discovery

Returns the list of all active objects with URLs to their REST endpoints.

```
GET /
```

It is also possible to get a more detailed list of REST endpoints for a specific model.

```
GET /?id={model.id}

GET /?id=todo
GET /?id=contact

```

Note: These endpoints must be enabled in the configuration with `{ apiInfo: true }`.

<a name="API_Charts"></a>
#### Charts

Returns the number of records by value of a field (rows `{ id, label, value }`), w/ the same filters and search as the list:

- `lov`, `boolean`: by value. A `lov` w/ many values (ex: actors): each value, the 10 most frequent ones and the rest as one group with id `"_other"`.
- `integer`, `decimal`, `money`: by value (12 values or less), else by range of a round size (about 10): rows `{ value, from, to }` (from included, to excluded, as the filter `bw.from,to`).
- `date`, `datetime`: by month (2 years or less), year (30 years or less) or decade: rows `{ id, label, value, from, to }`.
- `text` (also w/ many values): the 10 most frequent values, by count, and the rest as `"_other"`.

`_by={field}` splits the counts by the values of a second field (a `lov` w/ one value or a `boolean`): one row for each value and value of the second field, w/ `by_id` and `by_label` (ex: `GET /todo/chart/category?_by=complete`).

Use `noCharts: true` on a field to exclude it from charts.

```
GET /{model.id}/chart/{field.id}

GET /todo/chart/category
```

#### Stats

Returns the total count, and one object per field with the number of nulls (or empty strings), plus the min, max, average, variance, standard deviation and total for numeric fields, or the min and max length for string fields.

```
GET /{model.id}/stats

GET /todo/stats
```

Accepts the same filters and search as the list (ex: `GET /todo/stats?complete=0&search=abc`).

```json
{
  "count": 42,
  "title": { "nulls": 3, "minLength": 4, "maxLength": 52 },
  "price": { "nulls": 5, "min": 1, "max": 99, "avg": 20.5, "sum": 861, "stddev": 12.3, "variance": 151.3 },
  "category": { "nulls": 0 }
}
```

#### Lists of Values

Dropdown fields in the UI (field.type="lov" in the model) have a REST endpoint to get the list of values. This endpoint can also take a search query parameter.

```
GET /{model.id}/lov/{field.id}

GET /todo/lov/category
GET /todo/lov/category?search=pro
```

Editors can add values to a list (ex: import of a CSV). The missing ones are added, and the ids of all of them are returned.

```
POST /{model.id}/lov/{field.id}   { "names": ["Home", "Garden"] }
```

#### File upload

Uploads a file to the server filesystem, in a subfolder named after the model id inside the directory specified by `uploadPath` in config.ts.

```
POST /{model.id}/upload/{id}

POST /comics/upload/5
```

The file is sent as `multipart/form-data` (one file per request). The answer has its name on the server: `{ duplicate, fileName, id, model }`. The record is not changed: save the name in its field.

File names are sanitized (no directories or special characters) and never overwrite an existing file (a random suffix is added). Errors: 404 unknown model, 400 no file, 413 file too large, 415 file type not allowed.

#### Counts

Returns the number of records and comments of each object, as the user can see them.

```
GET /counts
```

#### Outside source

Refreshes the records of a model from its `source` (ex: GitHub repos, a Google Sheet): new records are added, the others updated. Answers `{ added, updated, total }`.

```
POST /{model.id}/source/fetch
```

#### Nested collections

If the model has collections defined, they can be queried with this endpoint.

```
GET /{model.id}/collec/{collection.id}?id={id}

GET /winecellar/collec/wine_tasting?id=1
```

<a name="API_Models"></a>
#### Models

Models are stored in the database as JSON (table "evol_model"). Each model has a version number (`_version`), and every saved version is kept (table "evol_model_history").

Get all models (with their `_version`).

```
GET /meta/models
```

Get one model.

```
GET /meta/models/{modelid}

GET /meta/models/todo
```

Get the [JSON Schema](https://json-schema.org/) of the metamodel (the properties a model can have, with their descriptions). The Designer of the UI uses it to check models while they are edited.

```
GET /meta/schema
```

Get the saved versions of a model, or one of them.

```
GET /meta/models/{modelid}/history

GET /meta/models/{modelid}/history/{version}
```

Create a model (POST the model as JSON).

```
POST /meta/models
```

Update a model (PUT the model as JSON, with the `_version` it was read with). If someone else saved the model in between, the update is refused with a 409 error.

```
PUT /meta/models/{modelid}
```

Delete a model. Its table and data are kept in the database. Models used by other models (in lov fields or collections) can't be deleted.

```
DELETE /meta/models/{modelid}
```

Change who can see an app: `private`, `managed` or `public` (see [Visibility of apps](../../METAMODEL.md#visibility-of-apps)). Only its owner or an admin can.

```
PUT /meta/models/{modelid}/visibility   { "visibility": "public" }
```

Add `?dryRun=true` to POST or PUT to only check the model and list the changes to the database, without saving.

Models are validated before they are saved (names of tables and columns, field types, references to other models...). Invalid models are refused with a 400 error and the list of invalid properties:

```json
{
  "error": "Invalid model",
  "invalids": [{ "id": "fields[2].column", "value": "my col", "condition": "letters, digits and _ only (not starting w/ a digit)" }]
}
```

Saving a model also updates the database (in the same transaction):

- a new model creates its table (and the tables for its lists of values),
- a new field adds a column,
- nothing is ever dropped: removed fields keep their columns and data,
- changing the type of a column or the table of a model is refused.

The answer to POST and PUT has the saved model, the SQL run, and warnings:

```json
{
  "model": { "id": "todo", "_version": 3, "...": "..." },
  "sql": ["ALTER TABLE \"morphe\".\"task\" ADD COLUMN IF NOT EXISTS \"tag\" text;"],
  "warnings": [],
  "dryRun": false
}
```

Note: POST, PUT, and DELETE must be enabled in the configuration with `{ apiDesigner: true }`, and need the designer role (see [Users and Login](#Auth)).

#### Templates, tables and imports

Used by the pages "Install apps", "Map a table" and "Import" of the UI. They need the designer role and `{ apiDesigner: true }`.

```
GET  /meta/templates                    library of app templates
POST /meta/templates/install            { "ids": ["tasks"], "sampleData": true }
GET  /meta/db/tables                    tables of the database
GET  /meta/db/tables/{table}/model      model proposed for a table (not saved)
POST /meta/import/url                   { "url": "..." }: content of a Google Sheet, CSV or JSON link
```

#### Schema tables and columns

These endpoints query the database structure (rather than the data) and return lists of tables and columns.

List of schema tables (props: table, type, readOnly).

```
GET /db/tables
```

List of columns (props: column, type, required) for a specified table.

```
GET /db/{table_name}/columns

GET /db/contact/columns
GET /db/task/columns
```

Note: These endpoints must be enabled in the configuration with `{ schemaQueries: true }`.

#### API version

Returns the API version from package.json.

```
GET /version
```

<a name="Auth"></a>
## Users and Login

Users have a role:

| Role   | Can                                                                 |
|--------|---------------------------------------------------------------------|
| viewer | Read records, models, charts, and stats.                            |
| editor | Viewer, plus create, update, delete, and upload records.            |
| designer | Editor, plus edit models (Designer, templates, imports) and query the database structure. |
| admin  | Designer, plus users, the admin apps (world "admin") and mass update. |

Users and sessions are stored in the tables "evol_user" and "evol_session" (created by the SQL script `005_create_evol` from [@metamorphe/models](../models/README.md)). Passwords are stored as scrypt hashes.

Create a user, or set a new password (and role) for an existing one:

```bash
# Password generated and shown once
npm run user:add -- you@example.com admin --name="Your Name"

# Password given
npm run user:add -- someone@example.com viewer --password=a-long-password
```

Setting a new password ends the sessions of the user.

Log in (the answer sets the session cookie, "httpOnly" so scripts can't read it):

```
POST /auth/login
{ "email": "you@example.com", "password": "..." }
```

Log in with Google (needs `auth.googleClientId`), with the ID token from "Sign in with Google":

```
POST /auth/google
{ "credential": "..." }
```

Log out, or get the current user and role:

```
POST /auth/logout
GET /auth/me
```

Get or change your own profile (`avatarColor`, `profile`, `homepage`, `linkedin`, `github`):

```
GET   /auth/me/profile
PATCH /auth/me   { "avatarColor": "#2563eb" }
```

Manage users (admin role). A password is generated (and returned once) when none is given. Admins can't delete or deactivate themselves, or remove their own admin role. A new password, or deactivating a user, ends the user's sessions.

```
GET    /auth/users
POST   /auth/users       { "email", "name", "role", "password" (optional) }
PATCH  /auth/users/{id}  { "name", "role", "active", "password", "resetPassword": true }
DELETE /auth/users/{id}
```

Requests without the role needed are refused with a 401 error (not logged in) or 403 (logged in, but role too low). After 10 failed logins in 15 minutes, logins from that IP address are refused for a while. After 10 failed logins in a row for the same account (from any IP), its password login is locked for 15 minutes, then 30 minutes, 1 hour... (doubled each time, up to 24 hours); a successful login resets the count. "Sign in with Google" is not locked. Locks are kept in memory (a restart clears them).

To disable login (all requests are allowed), set `{ auth: { enabled: false } }` in the configuration.

<a name="APIDocs"></a>
## API Documentation

The API automatically generates an [OpenAPI 3.1](https://swagger.io/specification/) specification from the loaded models — no manual authoring required. Every field type, required constraint, and endpoint is derived directly from the model definitions.

#### OpenAPI spec

Returns the full OpenAPI 3.1 spec as JSON, reflecting all currently active models.

```
GET /api/v1/openapi.json
```

#### Swagger UI

An interactive API explorer is served as a static page at: [http://localhost:2000/api-docs.html](http://localhost:2000/api-docs.html)

It loads [Swagger UI](https://swagger.io/tools/swagger-ui/) and points it at `/api/v1/openapi.json`. Every model gets its own tag grouping CRUD, stats, charts, list-of-values, and sub-collection endpoints. The spec and the UI stay in sync with the models automatically — adding or modifying a model is immediately reflected.

![screenshot](./screenshot-swagger.png)

![screenshot](./screenshot-swagger-try.png)

The spec can also be imported directly into [Postman](https://www.postman.com/), [Insomnia](https://insomnia.rest/), or any OpenAPI-compatible client or code generator.

<a name="RateLimit"></a>
## Rate Limiting

All API endpoints are rate-limited per IP address to protect the server and database from abuse. The default is 500 requests per 15-minute window, configurable via `rateLimit` in config.js. Set it to `0` to disable rate limiting entirely.

When the limit is exceeded the API returns `429 Too Many Requests` with a `RateLimit` header indicating when the window resets.

#### Reverse proxy setup

If the server runs behind a reverse proxy (nginx, Apache, a load balancer, Heroku, Render, Railway, etc.), Express sees the proxy's IP address instead of the real client IP. Without correction, the rate limiter would count all users as one and block everyone simultaneously.

To fix this, set `trustProxy: true` in config.js. This tells Express to read the real client IP from the `X-Forwarded-For` header that the proxy injects:

```js
// config.js
rateLimit: 500,
trustProxy: true,   // enable when behind nginx, Heroku, etc.
```

Only enable `trustProxy` if you actually control the proxy and trust it to set `X-Forwarded-For` correctly — enabling it on a directly internet-facing server would allow clients to spoof their IP and bypass the limiter.


<a name="License"></a>
## License


Released under the [AGPLv3 license](LICENSE).

Encourage this project by becoming a [sponsor](https://github.com/sponsors/evoluteur).

Copyright (c) 2026 [Olivier Giulieri](https://evoluteur.github.io/).