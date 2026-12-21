/*!
 *  @metamorphe/core :: types.ts
 *  Types for the metamodel (models are stored in the database as JSON).
 *  https://github.com/evoluteur/metamorphe
 *  (c) 2026 Olivier Giulieri
 */

import type { LayoutItem } from "./layout.ts";

export enum FieldType {
  text = "text",
  textmultiline = "textmultiline",
  boolean = "boolean",
  integer = "integer",
  decimal = "decimal",
  money = "money",
  date = "date",
  datetime = "datetime",
  time = "time",
  lov = "lov",
  list = "list",
  html = "html",
  markdown = "markdown",
  formula = "formula",
  email = "email",
  image = "image",
  url = "url",
  color = "color",
  hidden = "hidden",
  json = "json",
  document = "document",
}

export type FieldTypeEasy =
  | FieldType
  | "text"
  | "textmultiline"
  | "boolean"
  | "integer"
  | "decimal"
  | "money"
  | "date"
  | "datetime"
  | "time"
  | "lov"
  | "list"
  | "html"
  | "markdown"
  | "formula"
  | "email"
  | "image"
  | "url"
  | "color"
  | "hidden"
  | "json"
  | "document";

export interface FieldBase {
  id: string;
  label: string;
  type: FieldTypeEasy;
  // - many values of this type (stored as a Postgres array)
  isArray?: boolean;
  required?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  minLength?: number;
  min?: number;
  max?: number;
  regExp?: string;
  defaultValue?: unknown;
  lovIcon?: boolean;
  inMany?: boolean;
  inList?: boolean;
  inCharts?: boolean;
  noCharts?: boolean;
  noStats?: boolean;
  noFilters?: boolean;
  list?: unknown;
  // - JSON Schema of the value (fields of type "json")
  schema?: Record<string, unknown>;
  object?: string;
  entity?: string;
  onlyDB?: boolean;
  onlyUI?: boolean;
  unique?: boolean;
  // - personally identifiable information: anonymized when sent
  pii?: boolean;
}

export interface Field extends FieldBase {
  // UI properties
  labelShort?: string;
  // - most characters of the text in the List and Cards views (0: no limit)
  cardMaxLength?: number;
  labelEdit?: string;
  labelCharts?: string;
  labelFalse?: string;
  labelTrue?: string;
  labelCards?: string;
  height?: number | string;
  chartType?: string;
  help?: string;
  css?: string;
  placeholder?: string;
  mini?: string;
  format?: string;
  /** Input of the field in Edit (ex: "slider" for a number w/ min and max) */
  widget?: string;
  img?: string;
  // DB properties
  column?: string;
  dbcolumn?: string;
  lovTable?: string;
  dbtablelov?: string;
  lovColumn?: string;
  lovKey?: string;
  dbcolumnreadlov?: string;
  deleteTrigger?: boolean;
  inSearch?: boolean;
  t2?: string;
}

export interface CollectionBase {
  id: string;
  title?: string;
  label?: string;
  object?: string;
  entity?: string;
}

export interface Collection extends CollectionBase {
  table?: string;
  column?: string;
  icon?: string;
  orderBy?: string;
  order?: string;
  fields?: (Field | string)[];
}

// - action in the menu of a record (Browse and Edit). "addTo": adds the
//   record to a list (ex: a track to a playlist) by creating a record in a
//   link model (ex: "playlist_track")
export interface ModelAction {
  id: string;
  type: "addTo";
  label: string;
  // - link model (many-to-many) where the record is created
  object: string;
  // - field of the link model for this record (ex: "track")
  field: string;
  // - field of the link model for the list (ex: "playlist"): a sub-menu of
  //   its records
  target: string;
  // - field of the link model set to the last value + 1 in the list
  order?: string;
  // - field of this record whose value is added (a lov field linking to the
  //   object of "field"), default: the record itself (ex: on a playlist
  //   track, "track": its track is added to another playlist)
  from?: string;
}

export interface ModelBase {
  id: string;
  title?: string;
  label?: string;
  icon?: string;
  world?: string | null;
  name?: string;
  namePlural?: string;
  schema?: string;
  active?: boolean;
  titleField?: string;
  noCharts?: boolean;
  noStats?: boolean;
  // - deleting a record flags it as deleted ("deleted_at"), it stays in the DB
  softDelete?: boolean;
  // - second-class object: id of its lov field linking to the object it
  //   belongs to (ex: "workout" on "workout_set"). None: first-class object
  parent?: string;
  // - records come from the stored models, not from a table (Designer):
  // - "models" (one record per model), "fields" (one record per field),
  // - "json" (one record per model w/ the whole model in a JSON field)
  dataSource?: "models" | "fields" | "json";
  // - data fetched from an outside source (ex: GitHub repos of a user), to
  //   refresh the records ("Fetch from GitHub")
  source?: {
    fetch: string;
    params?: Record<string, string>;
    label?: string;
    // - "url": column of the source for each field (field id -> column name)
    columns?: Record<string, string>;
  };
  // - actions in the menu of a record (ex: "Add to playlist")
  actions?: ModelAction[];
}

export interface Model extends ModelBase {
  oid?: string | number;
  position?: number;
  defaultViewMany?: string;
  defaultViewOne?: string;
  // - page a record opens from the List and Cards views, instead of its
  //   Browse view (ex: "/dashboards/{id}")
  recordUrl?: string;
  titleFunction?: string | null | ((d: any) => string);
  pKey?: string;
  table?: string;
  fields: Field[];
  // - layout of the Browse and Edit views (see layout.ts)
  layout?: LayoutItem[];
  collections?: Collection[];
  help?: string;
  searchFields?: string[];
  schemaTable?: string;
  fieldsH?: Record<string, Field>;
  collecsH?: Record<string, Collection>;
  _prepared?: boolean;
}
