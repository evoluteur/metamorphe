# Metamorphe — Metamodel

The metamodel is the model of models: the language used to describe an
application. One model describes one **object** (e.g. a to-do task) with its
**fields**, **layout** and **collections**. The same model drives the database,
the REST API, the MCP tools and every UI view (List, Cards, Edit, Browse,
Charts, Stats).

Based on [evolutility-models](https://github.com/evoluteur/evolutility-models).
Source of truth for the types: `packages/models/scripts/types.ts`.

- [Example](#example)
- [Object](#object)
- [Field](#field)
- [Field types](#field-types)
- [Many values (isArray)](#many-values-isarray)
- [Layout](#layout)
- [Collection](#collection)
- [Actions](#actions)
- [First and second-class objects (parent)](#first-and-second-class-objects-parent)
- [System fields](#system-fields)
- [Where models live](#where-models-live)
- [Designer](#designer)
- [Dashboards](#dashboards)
- [Custom views](#custom-views)
- [Visibility](#visibility)
- [Soft delete](#soft-delete)
- [Personal information (pii)](#personal-information-pii)
- [Records of any object](#records-of-any-object)

In the tables below, **UI** = used by the UI, **API** = used by the API/database.

## Example

```ts
export const todo = {
  id: "todo",
  world: "organizer",
  label: "To-Do List",
  name: "task",
  namePlural: "tasks",
  icon: "todo.svg",
  titleField: "title",
  table: "task",
  fields: [
    {
      id: "title",
      label: "Title",
      type: "text",
      required: true,
      maxLength: 255,
      inMany: true,
      inSearch: true,
    },
    {
      id: "duedate",
      column: "due_date",
      label: "Due Date",
      type: "date",
      inMany: true,
    },
    {
      id: "category",
      column: "category_id",
      label: "Category",
      type: "lov",
      list: [
        { id: 1, text: "Home" },
        { id: 2, text: "Work" },
      ],
      inMany: true,
    },
  ],
  layout: [
    {
      type: "panel",
      label: "Task",
      fields: ["title", { id: "duedate", width: 5 }, "category"],
    },
  ],
} satisfies Model;
```

## Object

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `id` | Unique key of the object, used in API paths (`/api/v1/{id}`) and as the `object` of the MCP tools. | X | X |
| `world` | Application the object belongs to (e.g. `organizer`, `music`). | X | X |
| `label` / `title` | Application name shown to users (e.g. "Address book"). | X | X |
| `name` / `namePlural` | Record name, singular and plural (e.g. "contact", "contacts"). | X | |
| `icon` | Icon file (e.g. `cube.svg`). | X | |
| `active` | The object is enabled. | X | X |
| `position` | Order in menus. | X | |
| `fields` | Array of [fields](#field). | X | X |
| `layout` | [Layout](#layout) of the Browse and Edit views: panels (w/ their fields and widths) and tabs. Default: one panel with all fields. | X | |
| `collections` | Array of [collections](#collection) (nested lists, master-details). | X | X |
| `actions` | Array of [actions](#actions) in the menu of a record (ex: "Add to playlist"). | X | X |
| `titleField` | Id of the field used as the record title. | X | X |
| `titleFunction` | Record title computed from the data. Stored as a template: `"{firstname} {lastname}"`. | X | X |
| `table` | Main database table. Default: the object `id`. | | X |
| `pKey` | Primary key column (single serial column). Default: `id`. In the data the key is always `id`. | | X |
| `defaultViewMany` | Default view for many records: `list` or `cards`. | X | |
| `defaultViewOne` | Default view for one record: `browse`, `edit`. | X | |
| `recordUrl` | Page a record opens from the List and Cards views, instead of its Browse view, w/ `{id}` for the record id (ex: `"/dashboards/{id}"` for dashboards). | X | |
| `noCharts` / `noStats` | No Charts / Stats view for this object. | X | X |
| `softDelete` | Deleting a record only flags it as deleted (see [Soft delete](#soft-delete)). | | X |
| `parent` | Second-class object: id of its lov field linking to the object it belongs to, or id of that object when it links to this one, directly or through a third object (see [parent](#first-and-second-class-objects-parent)). | X | X |
| `onlyDB` | Only to generate the table: not stored w/ the other models, so no API and no app (ex: `user`, table `evol_user`). | | X |
| `help` | Help text for the object. | X | |
| `readOnly` | No New, Edit or Delete in the UI (not checked by the API). | X | |
| `noActivity` | Records are not tracked in Activity. | X | |
| `searchFields` | Ids of the fields used in text search. Default: the fields w/ `inSearch`, or the text fields w/ `inMany` when there are none. | | X |
| `source` | Outside source to refresh the records from: `fetch` (`github-repos`, `npm-packages` or `url`), `params`, `label`, and `columns` (for `url`: field id → column of the source). | X | X |
| `dataSource` | Records come from the stored models, not from a table: `models` (one record per model), `fields` (one record per field) or `json` (one record per model, w/ the whole model in a JSON field). Used by the [Designer](#designer). | X | X |

## Field

For the API, a field is a column in a table. For the UI, it is an input in
Edit view and a column in List view.

> **`id` is the API name, `column` is the database column.** They often differ
> (`duedate` / `due_date`). Never use one for the other.

### Identity and data

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `id` | Unique key of the field (API and UI name). | X | X |
| `type` | One of the [field types](#field-types). | X | X |
| `isArray` | Many values of the type: a list (see [Many values](#many-values-isarray)). | X | X |
| `column` | Database column. Default: the field `id`. | | X |
| `label` | Field label (required fields get an asterisk). | X | |
| `defaultValue` | Value for new records. | X | X |
| `onlyDB` / `onlyUI` | Field exists only in the database / only in the UI. | X | X |
| `schema` | JSON Schema of the value (`json` fields): Edit shows a form generated from it. | X | |
| `pii` | Personally identifiable information: anonymized before it is sent to the UI (see [Personal information](#personal-information-pii)). | X | X |

### Validation

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `required` | Must have a value to save. | X | X |
| `readOnly` | Value can't be changed. | X | X |
| `unique` | Value must be unique. | X | X |
| `min` / `max` | Value range (numbers). | X | X |
| `minLength` / `maxLength` | Length range (text). | X | X |
| `regExp` | Regular expression the value must match. | X | X |

### Lists, search, charts

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `inMany` | Shown in List, Cards and Charts views (and returned in lists). | X | X |
| `inSearch` | Used in text search. | | X |
| `noFilters` | Excluded from filters. | X | X |
| `inCharts` | A text field in the Charts view, grouped by its values: the 10 most frequent ones and the rest as "Other" (ex: a state, not a title). On the Graph page, all the text fields can be picked. | X | |
| `noCharts` | Excluded from charts (see [chartable types](#field-types)). | X | X |
| `noStats` | Excluded from stats. | X | X |
| `chartType` | Default chart: `bars`, `pie` or `table`. | X | |

### Lists of values (`lov`, `list`)

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `list` | Inline values: `[{ id, text, icon? }]`. | X | X |
| `object` | Id of the model to link to (the values are its records). | X | X |
| `lovTable` | Table holding the values. | | X |
| `lovColumn` | Column with the value label. | | X |
| `lovKey` | Key column in `lovTable`. Default: `id`. | | X |
| `lovIcon` | Values have icons. | X | X |
| `deleteTrigger` | Deleting a value deletes the records using it (database creation only). | | X |

The API returns a lov field as three flat columns (`category`,
`category_txt`, `category_icon`); the UI turns them into `{ id, name, icon }`.

### Display

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `labelShort` | Shorter label for List and Cards. | X | |
| `cardMaxLength` | Most characters of the text in List and Cards (`text`, `textmultiline`, `markdown`): longer text is cut at a word, w/ "…" (the whole text as tooltip). `0`: no limit. Default: `cardMaxLength` of the UI config (200). | X | |
| `labelEdit` | Label in Edit view. | X | |
| `labelCharts` / `labelCards` | Label in Charts / Cards. | X | |
| `labelTrue` / `labelFalse` | Labels for boolean values. | X | |
| `height` | Number of lines (`textmultiline`, `markdown`). | X | |
| `format` | Display format for numbers: `"year"` (no thousands separator, ex: 1962), `"0000"` (4 digits, no separator), `"0,0"`, `"0,0.00"`, `"$0,0.00"`. | X | |
| `widget` | Input in Edit: `slider` (integer and decimal fields w/ `min` and `max`; shown w/ a bar in Browse, List and Cards). | X | |
| `placeholder` | Placeholder text in Edit. | X | |
| `help` | Help text. | X | |
| `css` | Extra CSS class. | X | |

## Field types

| Type | Value |
|---|---|
| `text` | single line of text |
| `textmultiline` | multiple lines of text |
| `html` | rich text |
| `markdown` | text in Markdown: edited w/ a Markdown editor, shown formatted in Browse, as plain text (one line) in List and Cards |
| `email`, `url` | text, validated and shown as a link |
| `integer`, `decimal`, `money` | numbers |
| `boolean` | yes / no |
| `date`, `datetime`, `time` | dates and times |
| `lov` | one value from a list (list of values) |
| `list` | several values from a list (multi-select) |
| `image`, `document` | uploaded file |
| `color` | color |
| `json` | JSON document |
| `formula` | computed value |
| `hidden` | stored, not shown |

Chartable types (Charts view, graphs of the Dashboards):

| Type | Grouped by |
|---|---|
| `lov` | value (w/ many values, ex: actors: each value, the 10 most frequent ones and the rest as "Other") |
| `boolean` | Yes / No |
| `integer`, `decimal`, `money` | value (12 values or less), else ranges of a round size (about 10, ex: 0 – 50, 50 – 100) |
| `date`, `datetime` | month (2 years or less), year (30 years or less), else decade |
| `text` | value: the 10 most frequent ones and the rest as "Other" (also w/ many values, ex: tags). In the Charts view only w/ `inCharts: true`, on the Graph page all of them |

A graph can be split by a second field, a `lov` (one value) or a `boolean`
("Split by" on the Graph page, `_by` in the API): stacked bars, or a table w/ a
column for each of its values (ex: tasks by category and by complete).

A click on a bar or a slice shows its records (ranges: filter `bw.from,to`, from included, to excluded).

## Many values (isArray)

With `isArray: true`, a field holds a list of values of its type instead of
one value (ex: tags, phone numbers, dates).

```ts
{
  id: "tags",
  column: "f_tags",
  label: "Tags",
  type: "text",
  isArray: true,
  maxLength: 50,
}
```

| | |
|---|---|
| Types | `text`, `integer`, `decimal`, `date`, `email`, `url` (refused for other types). |
| Database | Postgres array of the type (`text[]`, `integer[]`…). Changing `isArray` on a column holding data is refused, like a type change. |
| API | The value is a list: `["red", "blue"]`. Empty values are dropped, an empty list is saved as `null`. |
| Validation | `required`: at least one value. `min`, `max`, `minLength`, `maxLength`, `regExp` apply to each value. |
| Filters | `eq` / `ne`: one of the values is (is not) the value. `ct`, `nct`, `sw`, `fw`: on the values text. `null` / `nn`: no values / some values. |
| Search | With `inSearch`, the values are searched. |
| UI | Edit: one input per value w/ add and remove. Browse, List, Cards: the values side by side. |
| Charts | Only `lov` and `text`: each value (the 10 most frequent ones and the rest as "Other"). |
| Not used in | Stats (only the number of empty values), Mass update. |

With `type: "lov"`, `isArray` holds ids (`integer[]`):

- w/ `object`: records of another object (ex: the actors of a movie), picked
  w/ a typeahead; the other object can list them in a collection.
- w/o `object`: values of the field's own list (`list`, in its table of
  values, ex: the genres of a book), picked w/ checkboxes.

In both cases the API gives the ids and their names, and the filter "is any
of" (`in.1,2`) keeps the records w/ at least one of the values.

`isArray` is different from the `list` type: `list` picks several values from
a fixed list of values (ids), `isArray` holds free values.

## Layout

The layout places the fields in Browse and Edit: panels, their fields in
order and the width of each field, and tabs. Optional, UI only.

| Property | Meaning |
|---|---|
| `id` | Key of the panel (optional). |
| `type` | `panel` (default) or `tab`. |
| `label` | Title of the panel (title of the tab). |
| `fields` | Fields of the panel, in order (panels only): a field id, or `{ id, width }` for a narrower field. |
| `width` | Width of the panel in columns of a grid of 12 (1 to 12). Default: 12. |
| `header` / `footer` | Text above / below the fields. |
| `help` | Help text. |

The width of a field is in columns of the grid of its panel (1 to 12, default
12: the whole width). A field alone in its panel always takes the whole width.

```ts
layout: [
  {
    type: "panel",
    label: "Task",
    width: 7,
    fields: ["title", { id: "duedate", width: 5 }, { id: "category", width: 7 }],
  },
  { type: "panel", label: "Status", width: 5, fields: ["priority", "complete"] },
]
```

The width is part of the layout, not of the field: the field says what the
data is, the layout says where it goes. "Edit layout" mode (menu ⋮ of Browse
and Edit) saves the layout, and the "Width" of a field in the Designer is its
width in the layout.

> Older models had `groups` (now `layout`) and `width` on the fields. They
> are still read: the API turns them into a layout when it loads or saves a
> model.

### Tabs

An item of type `tab` starts a tab: the panels after it, until the next
tab, are in it. The panels before the first tab are shown above the tabs.
Tabs w/o panels are not shown. In "Edit layout" mode, all the panels are
shown (the tabs as headings).

```ts
layout: [
  { type: "panel", label: "Contact", fields: ["firstname", "lastname"] },
  { type: "tab", label: "Details" },
  { type: "panel", label: "Address", fields: ["address", "city"] },
  { type: "panel", label: "Phones", fields: ["phone", "mobile"] },
  { type: "tab", label: "Notes" },
  { type: "panel", label: "Notes", fields: ["notes"] },
]
```

In Edit, a tab w/ invalid fields gets a red dot, and the first one is shown
when the record can't be saved.

## Collection

Collections are nested lists of related records (master-details), shown in
Browse and Edit. Read-only.

```ts
collections: [
  {
    id: "music_album",
    label: "Albums",
    object: "album",
    column: "artist_id",
    orderBy: "title",
    fields: ["title", "cover", "length"],
  },
],
```

| Property | Meaning | UI | API |
|---|---|:-:|:-:|
| `id` | Key of the collection. | X | X |
| `label` / `title` | Collection title. | X | |
| `object` | Id of the model of the records. With it, `table` can be omitted. | X | X |
| `table` | Table of the records. | | X |
| `column` | Column in that table holding the parent record id. | | X |
| `orderBy` / `order` | Sort column / `asc` or `desc`. | | X |
| `fields` | Fields shown: field ids of the linked model, or field objects. | X | X |
| `icon` | Icon. | X | |
| `hideIfEmpty` | Hidden in Edit when empty (always hidden in Browse). | X | |
| `header` / `footer` / `help` | Text around the collection. | X | |

`getOne` returns collections under `collections`; the UI flattens them to
`record[collectionId]`.

## Actions

Actions add items to the menu (⋮) of a record in Browse and Edit (editors and
up). One type for now: `addTo` adds the record to a list, by creating a record
in a link model (many-to-many). Ex: on a track, "Add to playlist" has a
sub-menu of the playlists; a click creates a `playlist_track` (playlist, track,
position).

```ts
// model "track"
actions: [
  {
    id: "addToPlaylist",
    type: "addTo",
    label: "Add to playlist",
    object: "playlist_track",
    field: "track",
    target: "playlist",
    order: "position",
  },
],
```

| Property | Meaning |
|---|---|
| `id` | Key of the action. |
| `type` | `addTo` (only type implemented). |
| `label` | Label in the menu. |
| `object` | Link model where the record is created (ex: `playlist_track`). |
| `field` | Field of the link model for this record (a lov field linking to this model, ex: `track`). |
| `target` | Field of the link model for the list (a lov field linking to an object, ex: `playlist`): its records are the sub-menu. |
| `order` | Optional field of the link model set to the last value + 1 in the list (ex: `position`). |
| `from` | Optional field of this record whose value is added (a lov field linking to the object of `field`); default: the record itself. Ex: on a playlist track, `from: "track"` adds its track to another playlist. |

The actions are in the menu of a record (Browse, Edit), of the rows of the
lists and collections, and of the rows checked in a list (several records
added at once). A record is added only once to a list ("Already in …"
otherwise). Saving a model checks that `object`, `field`, `target`, `order`
and `from` exist and link as described.

## First and second-class objects (parent)

A **first-class** object stands on its own: it is an app in the menus (ex: a
workout). A **second-class** object belongs to another one: its records are
parts of a record of the other object (ex: the sets of a workout). It has
`parent`: the id of its lov field linking to that object.

```ts
// model "workout_set"
parent: "workout",
fields: [
  { id: "workout", type: "lov", object: "workout", column: "workout_id", ... },
  ...
]
```

No extra column: the link is the lov field (its column, foreign key and
joins). A link model w/ two lov fields (ex: `playlist_track`) has the one it
belongs to as `parent` (`playlist`); the other one stays a plain lov field.

When the link goes the other way (the object it belongs to has a lov field
to it, often a list of ids), `parent` is the id of that object:

```ts
// model "actor": the movies list their actors ("actors" of "movie")
parent: "movie",

// model "movie"
fields: [
  { id: "actors", type: "lov", object: "actor", isArray: true, ... },
  ...
]
```

When a third object links them (a lov field to each one), `parent` is the
id of the object too:

```ts
// model "exercise": the sets of the workouts link them ("workout_set" has a
// lov field "workout" and a lov field "exercise")
parent: "workout",
```

`parent` is read as a field of the model first, then as an object (linking
to it, or linked through a third object).

| | |
|---|---|
| Validation | `parent` must be a lov field (not `isArray`) linking to another object, or another object w/ a lov field linking to this one, or another object linked to this one by a third object (a lov field to each). |
| Menus | Second-class objects are shown in the side bar below their parent, when the parent (or one of its second-class objects) is the current page. A `parent` that can't be found: shown as a first-class object. |
| Designer | "Parent" in the Database panel of an object. |

Second-class objects: `workout_set`, `exercise`, `playlist_track`, `recipe_ingredient`,
`dream_interpretation`, `winetasting`, `actor`, `director`, `genre`, and the system objects
`dashboard_graph`, `handpick_item`, `user_group_member`.

## System fields

Added to every table by configuration (`packages/shared/db-config.ts`), not
declared in models:

| Option | Columns |
|---|---|
| `wTimestamp` | `created_at`, `updated_at` |
| `wWhoIs` | `created_by`, `updated_by` (user ids) |
| `wVisibility` | `visibility` (see [Visibility](#visibility)) |
| `softDelete` (on the object) | `deleted_at` (see [Soft delete](#soft-delete)) |

## Where models live

1. **Files** — `packages/models/models/{world}/{id}.ts`, listed in `all_models.ts`.
2. **Database** — `npm run codegen` generates SQL that stores each model as
   one JSON document in `evol_model` (versions in `evol_model_history`).
   Stored models are full (UI + API properties), JSON only (no functions), with
   defaults made explicit (`table`, `pKey`, `column`, lov tables).
3. **Runtime** — the API loads them at startup and serves them at
   `meta/models`. The Designer (UI) and Claude (chat and MCP) edit them there:
   saving validates, updates the tables (never drops), and hot-reloads.
4. **Back to files** — `npm run models:pull -w @metamorphe/models` writes
   models changed in the database back into the files.

## Designer

The Designer is a model-driven app like the others: two models describe the
metamodel itself, and the standard views (List, Browse, Edit) edit them.

| Model | Records | Record id |
|---|---|---|
| `object` (`dataSource: "models"`) | one per model | the model id (`todo`) |
| `field` (`dataSource: "fields"`) | one per field of a model | `{model}.{field}` (`todo.title`) |

Both are in `packages/models/models/designer/`. No table is generated for
them: the API builds their records from the stored models, and saving a
record saves the model (validation, table changes, history, hot reload).
Changing them needs the **designer** role. The JSON editor (`/designer/{id}`) is
still there for the properties the forms don't cover (layout, collections…).

## Dashboards

A dashboard is a collection of graphs, stored like the models in system
tables (`evol_…`), w/ two models in `packages/models/models/core/`:

| Model | Table | Fields |
|---|---|---|
| `dashboard` | `evol_dashboard` | `name`, `columns` (graphs side by side, 1 to 4), `position`, `description`; collection `graphs` |
| `dashboard_graph` | `evol_dashboard_graph` | `title`, `dashboard`, `entity` (object id), `field` (field id of a [chartable type](#field-types)), `chartType` (Bars, Pie, Table), `width` (in columns), `position`, `filters` (as in the url of a list: `complete=0&priority=in.1,2`) |

A graph is the chart of the Charts view for one field of an object
(`/{entity}/chart/{field}` in the API).

## Custom views

A custom view shows the records of an object in its own way: html, css and
js (kept apart), stored in the system table `evol_view` w/ the model `view`
(`packages/models/models/core/view.ts`).

| Field | Meaning |
|---|---|
| `label` | Name of the view (in the menu of the record). |
| `entity` | Id of the object (ex: `todo`). |
| `kind` | `One` (a record), `Handful` (2 to 10 records checked in a list), `Many` (the records of the list). |
| `saveMode` | Changes asked by the view: `Saved at once`, or `Saved w/ Save` (kept until the Save button of the app, as in Edit; One views only). |
| `roles` | Roles that see the view. None: everyone who can see the object. |
| `position` | Order in the menu. |
| `html` / `css` / `js` | The code of the view. |

The view runs in a sandboxed iframe (no same-origin: no session, no API, no
network) inside the app's shell (title, menu, Edit, Delete):

| Kind | Url | Where |
|---|---|---|
| One | `/{entity}/v/{viewId}/{id}` | menu ⋮ of the record (Browse, Edit) |
| Handful | `/{entity}/v/{viewId}?ids=1,2,3` | menu "Custom views" of the rows checked in List and Cards |
| Many | `/{entity}/v/{viewId}?search=…` (filters, order, page as for List) | views of the list, after List and Cards |

Many views get the shell of List and Cards: the count in the header, the
same filters bar (search, filters) and the pages; the view shows the records
of the page.

The app adds the design system (the variables
of the theme, a base stylesheet w/ `evol-panel`, `evol-badge`, `evol-label`,
`evol-muted`, buttons) and the bridge `evol.js`, before the view's js:

| Call | |
|---|---|
| `evol.onData(fn)` | `fn({ model, record, records, canEdit, mode, invalids })` on load and when the data changes (`mode`: `now` or `draft`; `invalids`: fields refused by Save). |
| `evol.update(id, values)` | Changes the record shown (values by field id, lov: id). A promise: rejected w/ the message, and the invalid fields in `err.invalids`. |
| `evol.open(id)` | Opens a record (Browse). |
| `evol.setQuery(query)` | Many views: other records (ex: another order), w/ `search`, `page` (from 0), `order` (`title.desc`) and filters by field id (`priority: "in.1,2"`). The data has the `query`, the `total` of records and the `pageSize`. |
| `evol.format(fieldId, value)` | Value as text (lov names, dates, numbers…). |

Views only update the records they show, w/ the checks of the API (roles,
validation, visibility); New and Delete stay in the app. Changing the views
needs the **designer** role; reading them, any role.
The demo data has no custom views.

## Visibility

Every record has a `visibility` (system field, needs `wWhoIs`). The owner is
the user in `created_by`.

| Value | Who sees it | Who changes it |
|---|---|---|
| `private` (default for new records) | owner, admins | owner, admins |
| `managed` | owner, editors, admins | owner, editors, admins |
| `public` | everyone | owner, editors, admins |

Only the owner or an admin changes the visibility itself. Lists, charts,
stats, lists of values and collections all follow these rules. Seed data is
`public`. Config flags: `wVisibility` (`packages/shared/db-config.ts`) and
`withVisibility` (ui).

### Visibility of apps

Apps (models) have an owner and a visibility too (columns `created_by` and
`visibility` of `evol_model`):

| Value | Who sees the app |
|---|---|
| `private` (default for new apps) | owner, admins |
| `managed` | owner, designers, admins |
| `public` (seed apps) | everyone |

Only the owner or an admin changes it: in the Designer (page of the model),
`PUT meta/models/{id}/visibility` (body `{ "visibility": "public" }`), or the
tool `model_visibility`. An app the user can't see is left out of the menus,
`meta/models`, counts, OpenAPI and the tools of Claude, and its end-points
answer 404. Comments, favorites, tags and dashboard graphs of hidden apps are
left out too. Models are sent w/ `_owner` and `_visibility`.

## Soft delete

With `softDelete: true` on an object, deleting a record does not remove it:
its column `deleted_at` gets the date, and the record stays in the database.

- Deleted records are no longer shown or used: lists, records, CSV, charts,
  stats, lists of values, collections, mass update, comments. They can't be
  updated.
- Their comments are kept.
- The table gets the column `deleted_at` (when the table is created, or when
  `softDelete` is turned on in the Designer). Turning it off shows the deleted
  records again.
- To restore a record, set its `deleted_at` back to `null` in the database.

## Personal information (pii)

Fields with `pii: true` hold personally identifiable information. The database
keeps the real values, the API anonymizes them before sending them (records,
lists, CSV, collections, lists of values):

| Type | Sent as |
|---|---|
| `text`, `textmultiline`, `html`, `markdown`, `url` | first letter of each word: `John Doe` → `J*** D***` |
| `email` | `john.doe@gmail.com` → `j***@g***.com` |
| other types (numbers, dates, images…) | `null` |

- Not used in search, filters, charts and stats (they would tell the values).
- Saving: a value sent back still anonymized (unchanged in Edit) is not saved
  over the real one; a new value is saved.
- For a `lov` field, the label is anonymized (not the id). A lov of an object
  whose label field is `pii` is anonymized too.

## Records of any object

Shared tables hold data about the records of any object, w/ the object
(`entity`) and the record id (`record_id`). Each has its model, so they can be
listed and searched like any app:

| Model | Table | What |
|---|---|---|
| `comment` | `evol_comment` | comments on a record |
| `favorite` | `evol_favorite` | favorites of each user (w/ the record title) |
| `tag` | `evol_tag` | tags of a record (lists filtered w/ `?_tag=name`) |

When a record is deleted, its comments, favorites and tags are deleted too
(kept w/ [soft delete](#soft-delete)).
