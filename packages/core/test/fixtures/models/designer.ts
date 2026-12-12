/*
  Designer models (records = the stored models), as stored by packages/models.
*/

import type { Model } from "../../../src/types.ts";

export const object = {
  "id": "object",
  "world": "designer",
  "dataSource": "models",
  "active": true,
  "position": 900,
  "name": "object",
  "namePlural": "objects",
  "icon": "doc/model.svg",
  "titleField": "label",
  "noCharts": true,
  "noStats": true,
  "layout": [
    {
      "type": "panel",
      "label": "Object",
      "width": 7,
      "fields": [
        { "id": "label", "width": 7 },
        { "id": "id", "width": 5 },
        { "id": "name", "width": 6 },
        { "id": "namePlural", "width": 6 },
        { "id": "world", "width": 6 },
        { "id": "icon", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "Options",
      "width": 5,
      "fields": [
        { "id": "active", "width": 6 },
        { "id": "position", "width": 6 },
        { "id": "defaultViewMany", "width": 6 },
        { "id": "defaultViewOne", "width": 6 },
        { "id": "noCharts", "width": 6 },
        { "id": "noStats", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "Database",
      "width": 7,
      "fields": [
        { "id": "table", "width": 6 },
        { "id": "titleField", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "Info",
      "width": 5,
      "fields": [
        { "id": "nbFields", "width": 4 },
        { "id": "version", "width": 4 },
        { "id": "json", "width": 4 }
      ]
    },
    {
      "type": "panel",
      "label": "Help",
      "width": 12,
      "fields": [
        "help"
      ]
    }
  ],
  "fields": [
    {
      "id": "label",
      "label": "Label",
      "type": "text",
      "required": true,
      "inMany": true,
      "inSearch": true,
      "maxLength": 100,
      "help": "Name of the application, e.g. \"Address book\".",
      "column": "label"
    },
    {
      "id": "id",
      "label": "Id",
      "type": "text",
      "required": true,
      "inMany": true,
      "inSearch": true,
      "maxLength": 50,
      "regExp": "^[a-zA-Z_][a-zA-Z0-9_]*$",
      "help": "Key of the object, used in the API path. Can't be changed once created.",
      "column": "id"
    },
    {
      "id": "name",
      "label": "Name (singular)",
      "type": "text",
      "required": true,
      "maxLength": 50,
      "help": "Name of one record, e.g. \"contact\".",
      "column": "name"
    },
    {
      "id": "namePlural",
      "label": "Name (plural)",
      "type": "text",
      "required": true,
      "maxLength": 50,
      "help": "Name of several records, e.g. \"contacts\".",
      "column": "namePlural"
    },
    {
      "id": "world",
      "label": "World",
      "type": "text",
      "inMany": true,
      "maxLength": 50,
      "help": "Application group the object belongs to, e.g. \"organizer\".",
      "column": "world"
    },
    {
      "id": "icon",
      "label": "Icon",
      "type": "text",
      "maxLength": 100,
      "help": "Icon file in \"pix/\", e.g. \"todo.svg\".",
      "column": "icon"
    },
    {
      "id": "active",
      "label": "Active",
      "type": "boolean",
      "inMany": true,
      "defaultValue": true,
      "help": "Shown in the menus.",
      "column": "active"
    },
    {
      "id": "position",
      "label": "Position",
      "type": "integer",
      "help": "Order in menus.",
      "column": "position"
    },
    {
      "id": "defaultViewMany",
      "label": "Default view (many)",
      "type": "lov",
      "list": [
        {
          "id": "list",
          "text": "List"
        },
        {
          "id": "cards",
          "text": "Cards"
        },
        {
          "id": "charts",
          "text": "Charts"
        }
      ],
      "column": "defaultViewMany",
      "lovTable": "object_defaultViewMany"
    },
    {
      "id": "defaultViewOne",
      "label": "Default view (one)",
      "type": "lov",
      "list": [
        {
          "id": "browse",
          "text": "Browse"
        },
        {
          "id": "edit",
          "text": "Edit"
        }
      ],
      "column": "defaultViewOne",
      "lovTable": "object_defaultViewOne"
    },
    {
      "id": "noCharts",
      "label": "No Charts",
      "type": "boolean",
      "column": "noCharts"
    },
    {
      "id": "noStats",
      "label": "No Stats",
      "type": "boolean",
      "column": "noStats"
    },
    {
      "id": "table",
      "label": "Table",
      "type": "text",
      "maxLength": 63,
      "regExp": "^[a-zA-Z_][a-zA-Z0-9_]*$",
      "help": "Database table. Default: the object id.",
      "column": "table"
    },
    {
      "id": "titleField",
      "label": "Title field",
      "type": "text",
      "maxLength": 50,
      "help": "Id of the field used as record title.",
      "column": "titleField"
    },
    {
      "id": "nbFields",
      "label": "Fields",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "column": "nbFields"
    },
    {
      "id": "version",
      "label": "Version",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "column": "version"
    },
    {
      "id": "json",
      "label": "JSON",
      "type": "url",
      "readOnly": true,
      "help": "Edit the whole model as JSON (all properties).",
      "column": "json"
    },
    {
      "id": "help",
      "label": "Help",
      "type": "textmultiline",
      "height": 3,
      "column": "help"
    }
  ],
  "collections": [
    {
      "id": "object_fields",
      "object": "field",
      "column": "model",
      "icon": "doc/tag_pink.svg",
      "fields": [
        "label",
        "fid",
        "type",
        "required",
        "inMany"
      ],
      "title": "Fields"
    }
  ],
  "title": "Objects",
  "table": "object",
  "pKey": "id"
} as unknown as Model;

export const field = {
  "id": "field",
  "world": "designer",
  "dataSource": "fields",
  "active": true,
  "position": 910,
  "name": "field",
  "namePlural": "fields",
  "icon": "doc/tag_pink.svg",
  "titleField": "label",
  "noCharts": true,
  "noStats": true,
  "layout": [
    {
      "type": "panel",
      "label": "Field",
      "width": 7,
      "fields": [
        { "id": "label", "width": 7 },
        { "id": "fid", "width": 5 },
        { "id": "type", "width": 6 },
        { "id": "model", "width": 6 },
        { "id": "column", "width": 6 },
        { "id": "labelShort", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "Options",
      "width": 5,
      "fields": [
        { "id": "required", "width": 6 },
        { "id": "readOnly", "width": 6 },
        { "id": "inMany", "width": 6 },
        { "id": "inSearch", "width": 6 },
        { "id": "unique", "width": 6 },
        { "id": "isArray", "width": 6 },
        { "id": "position", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "Validation",
      "width": 7,
      "fields": [
        { "id": "minLength", "width": 6 },
        { "id": "maxLength", "width": 6 },
        { "id": "min", "width": 6 },
        { "id": "max", "width": 6 },
        "regExp"
      ]
    },
    {
      "type": "panel",
      "label": "Layout",
      "width": 5,
      "fields": [
        { "id": "width", "width": 6 },
        { "id": "height", "width": 6 }
      ]
    },
    {
      "type": "panel",
      "label": "List of values (lov)",
      "width": 12,
      "fields": [
        { "id": "object", "width": 6 },
        { "id": "lovTable", "width": 6 },
        { "id": "lovColumn", "width": 6 },
        { "id": "lovIcon", "width": 6 },
        "list"
      ]
    },
    {
      "type": "panel",
      "label": "Help",
      "width": 12,
      "fields": [
        "help"
      ]
    }
  ],
  "fields": [
    {
      "id": "label",
      "label": "Label",
      "type": "text",
      "required": true,
      "inMany": true,
      "inSearch": true,
      "maxLength": 100,
      "column": "label"
    },
    {
      "id": "fid",
      "label": "Id",
      "type": "text",
      "required": true,
      "inMany": true,
      "inSearch": true,
      "maxLength": 63,
      "regExp": "^[a-zA-Z_][a-zA-Z0-9_]*$",
      "help": "Name of the field in the API.",
      "column": "fid"
    },
    {
      "id": "type",
      "label": "Type",
      "type": "lov",
      "list": [
        {
          "id": "text",
          "text": "text"
        },
        {
          "id": "textmultiline",
          "text": "textmultiline"
        },
        {
          "id": "boolean",
          "text": "boolean"
        },
        {
          "id": "integer",
          "text": "integer"
        },
        {
          "id": "decimal",
          "text": "decimal"
        },
        {
          "id": "money",
          "text": "money"
        },
        {
          "id": "date",
          "text": "date"
        },
        {
          "id": "datetime",
          "text": "datetime"
        },
        {
          "id": "time",
          "text": "time"
        },
        {
          "id": "lov",
          "text": "lov"
        },
        {
          "id": "list",
          "text": "list"
        },
        {
          "id": "html",
          "text": "html"
        },
        {
          "id": "formula",
          "text": "formula"
        },
        {
          "id": "email",
          "text": "email"
        },
        {
          "id": "image",
          "text": "image"
        },
        {
          "id": "url",
          "text": "url"
        },
        {
          "id": "color",
          "text": "color"
        },
        {
          "id": "hidden",
          "text": "hidden"
        },
        {
          "id": "json",
          "text": "json"
        },
        {
          "id": "document",
          "text": "document"
        }
      ],
      "required": true,
      "inMany": true,
      "column": "type",
      "lovTable": "field_type"
    },
    {
      "id": "model",
      "label": "Object",
      "type": "lov",
      "object": "object",
      "required": true,
      "inMany": true,
      "help": "Object the field belongs to.",
      "column": "model",
      "lovTable": "object"
    },
    {
      "id": "column",
      "label": "Column",
      "type": "text",
      "maxLength": 63,
      "regExp": "^[a-zA-Z_][a-zA-Z0-9_]*$",
      "help": "Database column. Default: the field id.",
      "column": "column"
    },
    {
      "id": "labelShort",
      "label": "Short label",
      "type": "text",
      "maxLength": 50,
      "help": "Used in List and Cards views.",
      "column": "labelShort"
    },
    {
      "id": "required",
      "label": "Required",
      "type": "boolean",
      "inMany": true,
      "column": "required"
    },
    {
      "id": "readOnly",
      "label": "Read only",
      "type": "boolean",
      "column": "readOnly"
    },
    {
      "id": "inMany",
      "label": "In lists",
      "type": "boolean",
      "inMany": true,
      "help": "Shown in List, Cards and Charts.",
      "column": "inMany"
    },
    {
      "id": "inSearch",
      "label": "In search",
      "type": "boolean",
      "column": "inSearch"
    },
    {
      "id": "unique",
      "label": "Unique",
      "type": "boolean",
      "column": "unique"
    },
    {
      "id": "isArray",
      "label": "Many values",
      "type": "boolean",
      "help": "A list of values (for types text, integer, decimal, date, email, url).",
      "column": "isArray"
    },
    {
      "id": "position",
      "label": "Position",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "column": "position"
    },
    {
      "id": "minLength",
      "label": "Min. length",
      "type": "integer",
      "column": "minLength"
    },
    {
      "id": "maxLength",
      "label": "Max. length",
      "type": "integer",
      "column": "maxLength"
    },
    {
      "id": "min",
      "label": "Min. value",
      "type": "decimal",
      "column": "min"
    },
    {
      "id": "max",
      "label": "Max. value",
      "type": "decimal",
      "column": "max"
    },
    {
      "id": "regExp",
      "label": "Regular expression",
      "type": "text",
      "maxLength": 200,
      "column": "regExp"
    },
    {
      "id": "width",
      "label": "Width (1-12)",
      "type": "integer",
      "min": 1,
      "max": 12,
      "column": "width"
    },
    {
      "id": "height",
      "label": "Height (lines)",
      "type": "integer",
      "min": 1,
      "max": 30,
      "column": "height"
    },
    {
      "id": "object",
      "label": "Linked object",
      "type": "lov",
      "object": "object",
      "help": "For type \"lov\": object whose records are the values.",
      "column": "object",
      "lovTable": "object"
    },
    {
      "id": "lovIcon",
      "label": "Values have icons",
      "type": "boolean",
      "column": "lovIcon"
    },
    {
      "id": "lovTable",
      "label": "Values table",
      "type": "text",
      "maxLength": 63,
      "column": "lovTable"
    },
    {
      "id": "lovColumn",
      "label": "Values column",
      "type": "text",
      "maxLength": 63,
      "column": "lovColumn"
    },
    {
      "id": "list",
      "label": "Values",
      "type": "json",
      "height": 5,
      "help": "For type \"lov\" or \"list\": the values, e.g. [{ \"id\": 1, \"text\": \"Work\" }].",
      "column": "list"
    },
    {
      "id": "help",
      "label": "Help",
      "type": "textmultiline",
      "height": 3,
      "column": "help"
    }
  ],
  "title": "Fields",
  "table": "field",
  "pKey": "id"
} as unknown as Model;
