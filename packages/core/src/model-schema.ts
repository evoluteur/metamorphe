/*!
 * @metamorphe/core :: utils/model-schema.ts
 * JSON Schema of the metamodel (what a model can contain), served at
 * "meta/schema". The Designer of metamorphe uses it to check
 * models while they are edited, suggest properties, and describe them.
 *
 * Names, patterns and field types come from model-validate.ts, which does the
 * checks when a model is saved (including those a schema can't express).
 */

import {
  collecIdRegex,
  fieldTypeIds,
  identifierRegex,
  orderByRegex,
} from "./model-validate.ts";

const str = (description: string) => ({ type: "string", description });
const bool = (description: string) => ({ type: "boolean", description });
const num = (description: string) => ({ type: "number", description });
const sqlName = (description: string) => ({
  type: "string",
  pattern: identifierRegex.source,
  description: description + " Letters, digits and _ only.",
});
const size = (description: string) => ({
  type: ["number", "string"],
  description,
});

const lovItem = {
  type: "object",
  description: "Item of a list of values.",
  properties: {
    id: {
      type: ["integer", "string"],
      description: "Id of the item (integer).",
    },
    text: str("Text displayed for the item."),
    icon: str("Icon file name for the item (with lovIcon)."),
  },
  required: ["id", "text"],
  additionalProperties: false,
};

const field = {
  type: "object",
  description: "Field of the model (a column in the database).",
  properties: {
    id: sqlName(
      "Unique key for the field, used as its name in the API (can be the same as the column, but doesn't have to be).",
    ),
    type: {
      type: "string",
      enum: fieldTypeIds,
      description:
        "Field type. Changing the type of a column holding data is refused.",
    },
    label: str("Field title (displayed with an asterisk for required fields)."),
    labelShort: str("Shorter label (used in List and Cards views)."),
    cardMaxLength: num(
      'Most characters of the text in the List and Cards views (longer text is cut at a word, w/ "…"). 0: no limit. Default: "cardMaxLength" of the UI config (200).',
    ),
    labelEdit: str("Label in the Edit view (if different)."),
    labelCharts: str("Label in charts (if different)."),
    labelCards: str("Label in the Cards view (if different)."),
    labelTrue: str('Text for "true" (boolean fields).'),
    labelFalse: str('Text for "false" (boolean fields).'),
    required: bool("The field is required for saving."),
    readOnly: bool("The field value can't be changed."),
    defaultValue: { description: "Default field value for new records." },
    min: num("Minimum value allowed (numeric fields)."),
    max: num("Maximum value allowed (numeric fields)."),
    minLength: num("Minimum length allowed (text fields)."),
    maxLength: num("Maximum length allowed (text fields)."),
    regExp: str("Regular expression used to validate the value."),
    unique: bool("The value must be unique."),
    pii: bool(
      'Personally identifiable information: the value is anonymized before it is sent (ex: "J*** D***"), and the field is not used in search, filters, charts and stats.',
    ),
    isArray: bool(
      'Many values of the field type (a list, stored as a Postgres array). For types text, integer, decimal, date, email, url, and lov w/ "object" (many records of that object, stored as a list of ids).',
    ),
    inMany: bool(
      "The field is shown in lists of records (List and Cards views).",
    ),
    inList: bool('Same as "inMany".'),
    inSearch: bool("The field is used in text searches."),
    inCharts: bool(
      'A text field is in charts (grouped by its values: the most frequent ones, and the rest as "Other").',
    ),
    noCharts: bool(
      'Exclude the field from charts ("chartable" fields: numbers, booleans, lists of values).',
    ),
    noStats: bool("Exclude the field from stats."),
    noFilters: bool("Exclude the field from filters."),
    list: {
      type: "array",
      items: lovItem,
      description:
        'Items of the list of values (fields of type "lov"). Without it, the list comes from the lov table.',
    },
    lovIcon: bool(
      'Items of the list of values have icons (fields of type "lov").',
    ),
    object: str('Id of the model to link to (fields of type "lov").'),
    chartType: {
      type: "string",
      enum: ["bars", "pie", "table"],
      description: "Default chart type for the field.",
    },
    height: size('Number of lines (fields of type "textmultiline").'),
    format: str(
      "Display format (dayjs for dates, Intl.NumberFormat for numbers).",
    ),
    widget: {
      type: "string",
      enum: ["slider"],
      description:
        'Input of the field in Edit: "slider" (types integer and decimal, w/ min and max; shown w/ a bar in Browse, List and Cards).',
    },
    help: str("Help on the field."),
    schema: {
      type: "object",
      description:
        'JSON Schema of the value (fields of type "json"). The Edit view shows a form generated from its properties.',
    },
    css: str("CSS class for the field."),
    placeholder: str("Placeholder text in the Edit view."),
    mini: str("Show the field in a smaller size."),
    img: str("Image for the field."),
    column: sqlName("Column in the table. Default: the field id."),
    lovTable: sqlName(
      'Table of the list of values (fields of type "lov"). Default: {table}_{field id}.',
    ),
    lovColumn: sqlName(
      'Column with the text of the list of values. Default: "name".',
    ),
    lovKey: sqlName('Key column of the list of values. Default: "id".'),
    deleteTrigger: bool(
      "Delete the records when their value in the list of values is deleted.",
    ),
    onlyDB: bool("Field only used by the server (ignored by the UI)."),
    onlyUI: bool("Field only used by the UI (no column in the table)."),
  },
  required: ["id", "type", "label"],
  additionalProperties: false,
};

const layoutItem = {
  type: "object",
  description:
    'Item of the layout of the Browse and Edit views: a panel of fields, or a tab (type "tab"): the panels after a tab (until the next one) are in it, the panels before the first tab are above the tabs.',
  properties: {
    id: str("Unique key for the panel (optional)."),
    type: {
      type: "string",
      enum: ["panel", "tab"],
      description:
        '"panel" (fields, default) or "tab" (starts a tab, no fields).',
    },
    label: str("Title of the panel (or of the tab)."),
    title: str('Same as "label".'),
    width: size(
      "Width of the panel (columns of a grid of 12, from 1 to 12). Default: 12.",
    ),
    help: str("Help on the panel."),
    header: str("Text displayed at the top of the panel."),
    footer: str("Text displayed below the panel."),
    fields: {
      type: "array",
      items: {
        oneOf: [
          { type: "string", description: "Id of a field (whole width)." },
          {
            type: "object",
            properties: {
              id: str("Id of the field."),
              width: {
                type: "integer",
                minimum: 1,
                maximum: 12,
                description:
                  "Width of the field (columns of a grid of 12, from 1 to 12). Default: 12.",
              },
            },
            required: ["id"],
            additionalProperties: false,
          },
        ],
      },
      description:
        'Fields of the panel, in order: field ids, or { id, width } for narrower fields (ex: ["title", { "id": "duedate", "width": 5 }]).',
    },
  },
  // - "fields": for panels (see model-validate)
  required: [] as string[],
  additionalProperties: false,
};

const action = {
  type: "object",
  description:
    'Action in the menu of a record (Browse and Edit). "addTo": adds the record to a list (ex: a track to a playlist) by creating a record in a link model.',
  properties: {
    id: { type: "string", description: "Unique key of the action." },
    type: { type: "string", enum: ["addTo"], description: "Type of action." },
    label: str('Label in the menu (ex: "Add to playlist").'),
    object: str('Id of the link model (ex: "playlist_track").'),
    field: str('Field of the link model for this record (ex: "track").'),
    target: str(
      'Field of the link model for the list (ex: "playlist"): a sub-menu of its records.',
    ),
    order: str(
      'Field of the link model set to the last value + 1 in the list (ex: "position").',
    ),
    from: str(
      'Field of this record whose value is added (a lov field linking to the object of "field"), default: the record itself (ex: "track" on a playlist track).',
    ),
  },
  required: ["id", "type", "label", "object", "field", "target"],
  additionalProperties: false,
};

const collection = {
  type: "object",
  description:
    "Nested collection (list of related records) in Browse and Edit views.",
  properties: {
    id: {
      type: "string",
      pattern: collecIdRegex.source,
      description:
        "Unique key for the collection (name of the sub-collection in the API).",
    },
    title: str("Collection title."),
    label: str('Same as "title".'),
    icon: str("Icon file name."),
    object: str("Id of the model of the records in the collection."),
    table: sqlName("Table of the records (default: the table of the object)."),
    column: sqlName("Column in the collection table linking to the record."),
    orderBy: {
      type: "string",
      pattern: orderByRegex.source,
      description:
        'Column(s) to sort by (e.g. "name" or "position, t1.id desc").',
    },
    order: str('Sort direction: "asc" or "desc".'),
    fields: {
      type: "array",
      items: { anyOf: [{ type: "string" }, { $ref: "#/definitions/field" }] },
      description:
        "Fields shown (ids of fields of the object, or field objects).",
    },
    help: str("Help on the collection."),
    header: str("Text displayed at the top of the collection."),
    footer: str("Text displayed below the collection."),
    hideIfEmpty: bool("Hide the collection when it has no records."),
  },
  required: ["id"],
  additionalProperties: false,
};

export const modelSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "evolutility-model",
  title: "Evolutility model",
  description: "Model of an object: its table, fields, layout and collections.",
  type: "object",
  properties: {
    id: sqlName(
      "Unique key for the model (used in routes and the API). Can't be changed.",
    ),
    title: str('Application name (e.g. "Address book").'),
    label: str('Same as "title".'),
    name: str('Object name, singular (e.g. "contact").'),
    namePlural: str('Object name, plural (e.g. "contacts").'),
    icon: str('Icon file name (e.g. "todo.svg").'),
    world: str('Application the object belongs to (e.g. "organizer").'),
    active: bool(
      "Only active models are listed in menus and the API discovery.",
    ),
    position: num("Position in menus."),
    oid: { type: ["integer", "string"], description: "Object id (legacy)." },
    table: sqlName(
      "Table in the database (default: the model id). Can't be changed.",
    ),
    pKey: sqlName('Primary key column (default: "id"). Can\'t be changed.'),
    titleField: str("Id of the field used as record title."),
    titleFunction: str(
      'Template for the record title, e.g. "{firstname} {lastname}". For "lov" fields use "{fieldid.name}".',
    ),
    defaultViewMany: {
      type: "string",
      enum: ["list", "cards"],
      description: "Default view for many records.",
    },
    defaultViewOne: {
      type: "string",
      enum: ["browse", "edit"],
      description: "Default view for one record.",
    },
    recordUrl: str(
      'Page a record opens from the List and Cards views, instead of its Browse view, w/ "{id}" for the record id (e.g. "/dashboards/{id}").',
    ),
    readOnly: bool("Records can't be changed."),
    noCharts: bool("No charts for this model."),
    noStats: bool("No stats for this model."),
    softDelete: bool(
      'Soft delete: deleting a record flags it as deleted (column "deleted_at"), it stays in the database but is no longer shown.',
    ),
    parent: {
      type: "string",
      description:
        'Second-class object: id of its lov field linking to the object it belongs to (ex: "workout" on "workout_set"), or id of the object it belongs to when that object links to it (ex: "movie" on "actor": "movie" has a lov field "actors" to "actor"). Not set: first-class object (in the menus).',
    },
    dataSource: {
      type: "string",
      enum: ["models", "fields", "json"],
      description:
        "Records come from the stored models, not from a table (Designer objects and fields).",
    },
    noActivity: bool("Don't track activity for this model."),
    source: {
      type: "object",
      description:
        'Outside source of the records, to refresh them (ex: { "fetch": "github-repos", "params": { "user": "octocat" }, "label": "GitHub" }, or { "fetch": "url", "params": { "url": "<Google Sheet, CSV or JSON link>" } }).',
      properties: {
        fetch: { type: "string" },
        params: { type: "object", additionalProperties: { type: "string" } },
        label: { type: "string" },
        columns: {
          type: "object",
          additionalProperties: { type: "string" },
          description:
            'fetch "url": the column of the source for each field (field id -> column name). Default: the column named like the field (id or label).',
        },
      },
      required: ["fetch"],
      additionalProperties: false,
    },
    help: str("Help on the model."),
    searchFields: {
      type: "array",
      items: { type: "string" },
      description:
        'Ids of the fields used in text searches (default: fields w/ "inSearch").',
    },
    fields: {
      type: "array",
      minItems: 1,
      items: { $ref: "#/definitions/field" },
      description: "Fields of the model.",
    },
    layout: {
      type: "array",
      items: { $ref: "#/definitions/layoutItem" },
      description:
        "Layout of the Browse and Edit views: panels (w/ their fields and widths) and tabs. Default: one panel w/ all the fields.",
    },
    collections: {
      type: "array",
      items: { $ref: "#/definitions/collection" },
      description: "Nested collections (lists of related records).",
    },
    actions: {
      type: "array",
      items: { $ref: "#/definitions/action" },
      description:
        'Actions in the menu of a record (ex: "Add to playlist", type "addTo").',
    },
  },
  required: ["id", "name", "namePlural", "fields"],
  additionalProperties: false,
  definitions: { field, layoutItem, collection, action },
};

export default modelSchema;
