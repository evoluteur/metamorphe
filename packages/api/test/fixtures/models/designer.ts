/*
  Designer models (records = the stored models), as stored by packages/models.
*/

import type { Model } from "../../../scripts/types.ts";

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
  "groups": [
    {
      "type": "panel",
      "label": "Object",
      "width": 62,
      "fields": [
        "label",
        "id",
        "name",
        "namePlural",
        "world",
        "icon"
      ]
    },
    {
      "type": "panel",
      "label": "Options",
      "width": 38,
      "fields": [
        "active",
        "position",
        "defaultViewMany",
        "defaultViewOne",
        "noCharts",
        "noStats"
      ]
    },
    {
      "type": "panel",
      "label": "Database",
      "width": 62,
      "fields": [
        "table",
        "titleField"
      ]
    },
    {
      "type": "panel",
      "label": "Info",
      "width": 38,
      "fields": [
        "nbFields",
        "version",
        "json"
      ]
    },
    {
      "type": "panel",
      "label": "Help",
      "width": 100,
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
      "width": 62,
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
      "width": 38,
      "help": "Key of the object, used in the API path. Can't be changed once created.",
      "column": "id"
    },
    {
      "id": "name",
      "label": "Name (singular)",
      "type": "text",
      "required": true,
      "maxLength": 50,
      "width": 50,
      "help": "Name of one record, e.g. \"contact\".",
      "column": "name"
    },
    {
      "id": "namePlural",
      "label": "Name (plural)",
      "type": "text",
      "required": true,
      "maxLength": 50,
      "width": 50,
      "help": "Name of several records, e.g. \"contacts\".",
      "column": "namePlural"
    },
    {
      "id": "world",
      "label": "World",
      "type": "text",
      "inMany": true,
      "maxLength": 50,
      "width": 50,
      "help": "Application group the object belongs to, e.g. \"organizer\".",
      "column": "world"
    },
    {
      "id": "icon",
      "label": "Icon",
      "type": "text",
      "maxLength": 100,
      "width": 50,
      "help": "Icon file in \"pix/\", e.g. \"todo.svg\".",
      "column": "icon"
    },
    {
      "id": "active",
      "label": "Active",
      "type": "boolean",
      "inMany": true,
      "width": 50,
      "defaultValue": true,
      "help": "Shown in the menus.",
      "column": "active"
    },
    {
      "id": "position",
      "label": "Position",
      "type": "integer",
      "width": 50,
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
      "width": 50,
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
      "width": 50,
      "column": "defaultViewOne",
      "lovTable": "object_defaultViewOne"
    },
    {
      "id": "noCharts",
      "label": "No Charts",
      "type": "boolean",
      "width": 50,
      "column": "noCharts"
    },
    {
      "id": "noStats",
      "label": "No Stats",
      "type": "boolean",
      "width": 50,
      "column": "noStats"
    },
    {
      "id": "table",
      "label": "Table",
      "type": "text",
      "maxLength": 63,
      "regExp": "^[a-zA-Z_][a-zA-Z0-9_]*$",
      "width": 50,
      "help": "Database table. Default: the object id.",
      "column": "table"
    },
    {
      "id": "titleField",
      "label": "Title field",
      "type": "text",
      "maxLength": 50,
      "width": 50,
      "help": "Id of the field used as record title.",
      "column": "titleField"
    },
    {
      "id": "nbFields",
      "label": "Fields",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "width": 33,
      "column": "nbFields"
    },
    {
      "id": "version",
      "label": "Version",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "width": 33,
      "column": "version"
    },
    {
      "id": "json",
      "label": "JSON",
      "type": "url",
      "readOnly": true,
      "width": 34,
      "help": "Edit the whole model as JSON (all properties).",
      "column": "json"
    },
    {
      "id": "help",
      "label": "Help",
      "type": "textmultiline",
      "height": 3,
      "width": 100,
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
  "groups": [
    {
      "type": "panel",
      "label": "Field",
      "width": 62,
      "fields": [
        "label",
        "fid",
        "type",
        "model",
        "column",
        "labelShort"
      ]
    },
    {
      "type": "panel",
      "label": "Options",
      "width": 38,
      "fields": [
        "required",
        "readOnly",
        "inMany",
        "inSearch",
        "unique",
        "isArray",
        "position"
      ]
    },
    {
      "type": "panel",
      "label": "Validation",
      "width": 62,
      "fields": [
        "minLength",
        "maxLength",
        "min",
        "max",
        "regExp"
      ]
    },
    {
      "type": "panel",
      "label": "Layout",
      "width": 38,
      "fields": [
        "width",
        "height"
      ]
    },
    {
      "type": "panel",
      "label": "List of values (lov)",
      "width": 100,
      "fields": [
        "object",
        "lovTable",
        "lovColumn",
        "lovIcon",
        "list"
      ]
    },
    {
      "type": "panel",
      "label": "Help",
      "width": 100,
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
      "width": 62,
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
      "width": 38,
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
      "width": 50,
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
      "width": 50,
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
      "width": 50,
      "help": "Database column. Default: the field id.",
      "column": "column"
    },
    {
      "id": "labelShort",
      "label": "Short label",
      "type": "text",
      "maxLength": 50,
      "width": 50,
      "help": "Used in List and Cards views.",
      "column": "labelShort"
    },
    {
      "id": "required",
      "label": "Required",
      "type": "boolean",
      "inMany": true,
      "width": 50,
      "column": "required"
    },
    {
      "id": "readOnly",
      "label": "Read only",
      "type": "boolean",
      "width": 50,
      "column": "readOnly"
    },
    {
      "id": "inMany",
      "label": "In lists",
      "type": "boolean",
      "inMany": true,
      "width": 50,
      "help": "Shown in List, Cards and Charts.",
      "column": "inMany"
    },
    {
      "id": "inSearch",
      "label": "In search",
      "type": "boolean",
      "width": 50,
      "column": "inSearch"
    },
    {
      "id": "unique",
      "label": "Unique",
      "type": "boolean",
      "width": 50,
      "column": "unique"
    },
    {
      "id": "isArray",
      "label": "Many values",
      "type": "boolean",
      "width": 50,
      "help": "A list of values (for types text, integer, decimal, date, email, url).",
      "column": "isArray"
    },
    {
      "id": "position",
      "label": "Position",
      "type": "integer",
      "readOnly": true,
      "inMany": true,
      "width": 50,
      "column": "position"
    },
    {
      "id": "minLength",
      "label": "Min. length",
      "type": "integer",
      "width": 50,
      "column": "minLength"
    },
    {
      "id": "maxLength",
      "label": "Max. length",
      "type": "integer",
      "width": 50,
      "column": "maxLength"
    },
    {
      "id": "min",
      "label": "Min. value",
      "type": "decimal",
      "width": 50,
      "column": "min"
    },
    {
      "id": "max",
      "label": "Max. value",
      "type": "decimal",
      "width": 50,
      "column": "max"
    },
    {
      "id": "regExp",
      "label": "Regular expression",
      "type": "text",
      "maxLength": 200,
      "width": 100,
      "column": "regExp"
    },
    {
      "id": "width",
      "label": "Width (%)",
      "type": "integer",
      "min": 1,
      "max": 100,
      "width": 50,
      "column": "width"
    },
    {
      "id": "height",
      "label": "Height (lines)",
      "type": "integer",
      "min": 1,
      "max": 30,
      "width": 50,
      "column": "height"
    },
    {
      "id": "object",
      "label": "Linked object",
      "type": "lov",
      "object": "object",
      "width": 50,
      "help": "For type \"lov\": object whose records are the values.",
      "column": "object",
      "lovTable": "object"
    },
    {
      "id": "lovIcon",
      "label": "Values have icons",
      "type": "boolean",
      "width": 50,
      "column": "lovIcon"
    },
    {
      "id": "lovTable",
      "label": "Values table",
      "type": "text",
      "maxLength": 63,
      "width": 50,
      "column": "lovTable"
    },
    {
      "id": "lovColumn",
      "label": "Values column",
      "type": "text",
      "maxLength": 63,
      "width": 50,
      "column": "lovColumn"
    },
    {
      "id": "list",
      "label": "Values",
      "type": "json",
      "height": 5,
      "width": 100,
      "help": "For type \"lov\" or \"list\": the values, e.g. [{ \"id\": 1, \"text\": \"Work\" }].",
      "column": "list"
    },
    {
      "id": "help",
      "label": "Help",
      "type": "textmultiline",
      "height": 3,
      "width": 100,
      "column": "help"
    }
  ],
  "title": "Fields",
  "table": "field",
  "pKey": "id"
} as unknown as Model;
