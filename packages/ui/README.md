# @metamorphe/ui

Part of [Metamorphe](../../README.md). For the setup, see the main README.



The React UI of Metamorphe: a set of **model-driven views** to [Browse](#Browse), [Edit](#Edit), [List](#List), [Cards](#Cards), [Charts](#Charts), [Stats](#Stats), [Overview](#Overview), and [Activity](#Activity).

With it you can easily build CRUD applications by writing models rather than code. It uses the REST API of [@metamorphe/api](../api/README.md). No hand-coding is necessary!

![Edit](../../assets/screenshots/one-edit.png)


### Table of Contents
1. [Start](#Start)
2. [Configuration](#Configuration)
3. [Views](#Views) for [One](#ViewsOne), [Many](#ViewsMany) records, and for [Comfort](#ViewsComfort)
4. [Models](#Models)
5. [Designer](#Designer)
6. [Login](#Login)
7. [License](#License)

<a name="Start"></a>
## Start

Set up the database and start the API first (see the [main README](../../README.md#setup)). Then, from the root of the repo:

```bash
npm run start:ui
```

In a web browser, go to the url [http://localhost:5173/](http://localhost:5173/). The UI gets its models from the API when it starts.


<a name="Configuration"></a>
## Configuration

Configurations options are specified in the file [/src/config.ts](src/config.ts). They apply to all apps (app specific options are specified in models).

| Option     | Description      | Example             |
|------------|------------------|---------------------|
| apiPath    | Path to the REST API. | "http://localhost:2000/api/v1/" |
| entityRoot | View shown at the object root url (ex: "/apps/todo/"): "list" (default) redirects to the List view, "overview" shows the Overview page. The Overview icon in the top bar is only shown with "overview". | "list" |
| useCache   | Enable/disable data caching (TanStack Query staleTime). | true |
| cacheDuration | Cache duration in seconds. | 120 (for 2 minutes) |
| filesUrl   | Url of the uploaded files: the folder "public/img/", where the API saves them ("uploadPath" in its configuration). The icons are in the same folder. | "/img/" |
| pageSize   | Page size in pagination.  | 50 |
| cardMaxLength | List and Cards: most characters of a text, cut at a word (0: no limit). Fields can have their own. | 200 |
| withActivity | Tracks and shows records activity (last visited and most visited). Currently implemented w/ the browser's localStorage, it will be moved to the server later. | true |
| withTimestamp | Tracks and shows timestamp for creation date and last update for every record. The DB tables need timestamp columns "updated_at" and "created_at" for the feature to work. (partial implementation) | true |
| withWhoIs | Shows who created and last updated records ("Updated 2 days ago by Ada"). Needs the option "wWhoIs" on the server. | true |
| withVisibility | Visibility of records: private (owner), managed (owner and editors), or public. Needs the option "wVisibility" on the server. Off: no visibility in the filters, lists, cards, Edit and Browse. | false |
| withComments | Comments on records (Browse, and their number in the List). | true |
| withCalendar | Calendar view (models w/ a date field) in the menu of the views. | false |
| activityListSize | Maximum number of records tracked by "withActivity". | 50 |
| networkMaxRecords | Network view: maximum number of records (dots) per object. The server's "maxPageSize" must be at least as big. | 100 |
| importMaxRows | Upload of a CSV or JSON file: maximum number of records in the file. | 10000 |
| locale | Language of the UI. | "en" |
| baseName | Prefix to run the app in a sub-directory (also set "homepage" in package.json). | "/evodemo/" |

### Preferences

Each user has a "Preferences" page (user menu, top right), saved in the browser except the avatar color:

- Theme: light or dark.
- Records per page in the List and Cards views (instead of "pageSize").
- Records of a collection (Edit view): open in a side panel (default) or on their own page.
- Avatar color (saved with the user, on the server).

Light and dark modes: the UI follows the OS setting by default, and the sun/moon button in the top bar switches between them (the choice is saved in the browser's localStorage).

<a name="Views"></a>
## Views

For any object, a single model defines UI elements across views in a simple declarative way.

The UI provides different types of view:

* Views for One - a single record: [Browse](#Browse), [Edit](#Edit).
* Views for Many - a collection of records: [List](#List), [Cards](#Cards), [Charts](#Charts), [Stats](#Stats), [Mass update](#MassUpdate).

The UI calls the REST API with [TanStack Query](https://tanstack.com/query).


<a name="ViewsOne"></a>
## Views for One object

[Browse](#Browse) - [Edit](#Edit)

<a name="Browse"></a>
### Browse
Shows all fields for viewing (read only). Fields are grouped in panels.

![Browse](../../assets/screenshots/one-browse.png)

Code: [/src/components/views/one/Browse/Browse.tsx](src/components/views/one/Browse/Browse.tsx)

Route: "/{entity}/browse/{id}"

In Browse and Edit, the star next to the title adds the record to the favorites of the user (or removes it). The favorites are listed in the app "Favorites" (model `favorite`).

Below the title, the tags of the record: a click on a tag shows the records with it (List view, "/{entity}/list?_tag={tag}"). Editors add tags (with suggestions from the tags of the object) and remove them. All the tags are listed in the app "Tags" (model `tag`).

<a name="Edit"></a>
### Edit
This view shows all fields for edition to create or update records.
It automatically performs validation based on the model.
Fields are grouped in panels and tabs.

![Edit](../../assets/screenshots/one-edit.png)

Code: [/src/components/views/one/Edit/Edit.tsx](src/components/views/one/Edit/Edit.tsx)

Route: "/{entity}/edit/{id}"

In Browse and Edit, the menu (⋮) has "Handpick", "Designer" (designers: "Edit layout", and "Edit field" w/ the list of the fields, then "New field"), "JSON", and "Delete". In Edit, a click on a record of a collection opens it in a side panel (or on its page, see [Preferences](#preferences); Ctrl/Cmd-click always opens its page).

#### Edit layout
In Browse and Edit, the menu (⋮) has "Designer" > "Edit layout" (designers). In this mode, drag fields to move them (also to another panel) and drag their right edge to resize them (or use the arrow keys on it, by 1 column of 12). "Save" saves the fields order and widths in the model (its `layout`), "Cancel" drops the changes. Route: "/{entity}/browse/{id}?layout=1" (or edit).

Code: [/src/components/views/one/shared/FormGroups/FormGroups.tsx](src/components/views/one/shared/FormGroups/FormGroups.tsx)


<a name="ViewsMany"></a>
## Views for Many objects

[List](#List) - [Cards](#Cards) - [Charts](#Charts) - [Stats](#Stats) - [Mass update](#MassUpdate)

<a name="List"></a>
### List
Gives a tabular view of a collection.

![List](../../assets/screenshots/many-list.png)

Code: [/src/components/views/many/List/List.tsx](src/components/views/many/List/List.tsx)

Route: "/{entity}/list" (and "/{entity}/" which redirects to it by default, see config option "entityRoot")

<a name="Cards"></a>
### Cards
Shows records side by side as cards.

![Cards](../../assets/screenshots/many-cards.png)

Code: [/src/components/views/many/Cards/Cards.tsx](src/components/views/many/Cards/Cards.tsx)

Route: "/{entity}/cards"

In List and Cards, the top right has "+" (new record), a toggle for List and Cards (its menu has the other views: Overview, Charts, Stats, Mass update...), and a menu (⋮):

- **Export**: "CSV data" and "JSON data" (the records w/ the filters, search and sort of the list), then "App model" (the model as JSON, admins).
- **Designer** > **List and Cards fields** (designers): a side panel w/ the fields of the object, their label, and whether they are shown in the List and Cards ("inMany"). "Save" updates the model, and the views right away.

Checked rows (List and Cards) show a bar at the bottom of the page: compare (2 to 5 rows), add to the favorites (or remove them, when they all are), handpick (to a list, or "New handpicked list"), the "Add to..." actions of the model, delete, and clear.

Filters: the filter button opens a popup w/ the fields on the left, and for the selected field its values (checkboxes) or a condition. Conditions are option buttons when there are less than 8 of them (ex: Favorite: "is true" or "is false"), a dropdown otherwise. With filters, "Save filters as selection" is at the bottom of the fields (editors).

<a name="MassUpdate"></a>
### Mass update
Changes one or several fields of many records at once. Pick a field, then a transformation (uppercase, trim, find and replace, add a number, shift a date...) or a new value, and add more fields if needed. The filters bar works like the one in the List and selects the records to update. The number of matching records is shown, the first 10 are previewed with their old and new values, and the update asks for confirmation. Only for admins, on models stored in tables.

![Mass Update](../../assets/screenshots/many-massupdate.png)

Code: [/src/components/views/many/MassUpdate/MassUpdate.tsx](src/components/views/many/MassUpdate/MassUpdate.tsx)

Route: "/{entity}/massupdate"


## Views for Analytics

**Graph**: one chart (bars, pie or table) of a field, optionally split by a
second field. It can be added to a dashboard.

![Graph](../../assets/screenshots/analytics-graph.png)


<a name="Charts"></a>
### Charts
Draws charts about the collection. Currently bars and pie charts are implemented, a list with count and percentages is also available. Only provided for fields of types like boolean, lov, integer, decimal, date... (not text or textmultilines).

![Charts](../../assets/screenshots/analytics-charts.png)

Code: [/src/components/views/analytics/Charts/Charts.tsx](src/components/views/analytics/Charts/Charts.tsx)

Route: "/{entity}/charts"

<a name="Stats"></a>
### Stats
Display last update, number of updates in the last week, the number of nulls for each field, and for numeric fields the min, max, count, average, or for string fields the min and max length.

![Stats](../../assets/screenshots/analytics-stats.png)

Code: [/src/components/views/analytics/Stats/Stats.tsx](src/components/views/analytics/Stats/Stats.tsx)

Route: "/{entity}/stats"


<a name="ViewsComfort"></a>
## "Comfort" views
Display a summary of the object and the latest activity on it.

<a name="Overview"></a>
### Overview
Display a summary of the object and the latest activity on it.

![Overview](../../assets/screenshots/comfort-overview.png)

Code: [/src/components/views/comfort/Overview/Overview.tsx](src/components/views/comfort/Overview/Overview.tsx)

Route: "/{entity}/overview" (and "/{entity}/" when the config option "entityRoot" is "overview")

<a name="Activity"></a>
### Activity
Show list of "last visited" and "most visited" records for the object (stored in the browser's localStorage).

![Activity](../../assets/screenshots/comfort-activity.png)

Code: [/src/components/views/comfort/Activity/Activity.tsx](src/components/views/comfort/Activity/Activity.tsx)

Route: "/{entity}/activity"



<a name="Models"></a>
## Models

Each model describes an object and its list of fields. A single model is used for all views (Browse, Edit, List, Cards...).
All fields are present in the Edit and Browse views. Fields can be flagged with "inMany" to be included in the List and Cards views, or "noCharts" and "noStats" to be excluded from the Charts or Stats views.

The UI gets the models from the API when it starts. Only models flagged as "active" are listed in the menus. They can be edited in the app with the [Designer](#Designer), or by Claude.

The properties of objects, fields, layout and collections, and where models are stored, are described in [METAMODEL.md](../../METAMODEL.md).

## Chat

The chat button at the bottom right opens a panel on the right (docked or floating), which stays open while you navigate. The chat also has its own page ("/chat"). Ask Claude about your data, change it, or create apps. Claude uses the same tools as the MCP server, as the logged-in user. Answers link to the records; the tools Claude used can be opened (with the data of a chart as bars). Changes are proposed first: "Confirm" or "Cancel". The conversation stays in the browser (session) until "New chat". Needs `ANTHROPIC_API_KEY` on the server.

Code: [/src/pages/Chat/Chat.tsx](src/pages/Chat/Chat.tsx)

<a name="Designer"></a>
## Designer

The Designer edits the models stored on the server, directly in the app. It is at "/designer" (link in the side bar, and "edit" icon next to each object in the menu).

- The list shows all models with their table, number of fields, version, and date of last change.
- A model is edited as [JSON5](https://json5.org/) (keys without quotes, comments, trailing commas) in a code editor ([CodeMirror](https://codemirror.net/)). It is stored as JSON, so comments are not kept after saving.
- While typing, mistakes are underlined (unknown properties, wrong types, invalid table or column names...), property names are suggested (Ctrl+Space), and hovering a property shows its description. This uses the JSON Schema of the metamodel served by the server.
- When you pause typing, the server checks the model and shows its errors, warnings, and the changes to the database ("Check changes" does it right away). "Save" saves the model and applies the changes.
- Saving a new model creates its table, and adding a field adds a column. Nothing is ever dropped: removed fields keep their columns and data. Changing the type of a column is refused.
- Changes apply right away (menus and views use the new model, no restart needed).
- Older versions of a model can be loaded in the editor (and saved again to restore them).
- If someone else saved the model in between, saving is refused: reload the model to get the latest version.
- "Export models (JSON)" and "Export data (JSON)" open a page ("/designer/export/models" or "/designer/export/data") w/ the objects by section (checkboxes, "All", "None"), a preview (the models, or the first 3 records of each object), and "Download". The data is one file of the records by object id (up to "jsonSize" records each on the server). "Import models (JSON)" creates or updates models from an export.
- The "Install apps" page creates apps from the library of templates: pick apps one by one, or a whole section w/ its checkbox.

Editing models requires the option "apiDesigner" in the server configuration, and the designer role (or admin).

### Sections of the menu

The side bar groups the apps by section (the "world" of their model). For designers, each section has a menu (⋮) next to its caret:

- **Add Section**: a new, empty section (kept in the browser until an app is put in it, with the "world" of its model).
- **Rename**: changes the "world" of all the models of the section.
- **Delete**: removes the section; its apps are not deleted, they go to "Other" (models without a "world").

<a name="Login"></a>
## Login

When the server requires a login, the app shows a login page first, then loads the models. The user and a "Log out" button are shown in the top bar. When the session expires, the login page is shown again. After a successful login, the browser offers to save the password (Chrome and Edge are told explicitly, w/ the Credential Management API, which needs HTTPS or localhost).

Users have a role: viewer, editor, designer or admin (see [Users and Login](../api/README.md#Auth) for what each can do).

Actions the role can't do are hidden (the server refuses them anyway): viewers don't see the links to add, edit, or delete records (and the Edit view opens as Browse); the Designer is for designers and admins, the Users screen for admins.

Admins manage users in the "Users" screen ("/users", link in the side bar): create users (with a password, or a generated one shown once), change their role, deactivate them, give them a new password, or delete them. If the server allows anonymous visitors ("anonymousRole"), the app opens without login and shows a "Log in" link instead.

<a name="License"></a>
## License

Copyright (c) 2026 [Olivier Giulieri](https://evoluteur.github.io/).

Released under the [AGPL-3.0 license](LICENSE).

