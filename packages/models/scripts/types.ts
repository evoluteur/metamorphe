/*!
 *  TypeScript declarations
 *  evolutility-models v0.3.0
 *  https://github.com/evoluteur/evolutility-models
 *  (c) 2026 Olivier Giulieri
 */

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
  // - personally identifiable information: anonymized when sent to the UI
  pii?: boolean;
}

export interface FieldUI extends FieldBase {
  // - most characters of the text in the List and Cards views (0: no limit)
  cardMaxLength?: number;
  labelShort?: string;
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
}

export interface FieldDB extends FieldBase {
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

export interface Field extends FieldBase {
  // UI properties
  labelShort?: string;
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

export interface CollectionUI extends CollectionBase {
  icon?: string;
  fields?: (FieldUI | string)[];
}

export interface CollectionDB extends CollectionBase {
  table?: string;
  column?: string;
  orderBy?: string;
  fields?: (FieldDB | string)[];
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
  // - only to generate the table: not stored w/ the models (no API, no app)
  onlyDB?: boolean;
  titleField?: string;
  noCharts?: boolean;
  noStats?: boolean;
  // - deleting a record flags it as deleted ("deleted_at"), it stays in the DB
  softDelete?: boolean;
  // - second-class object: id of its lov field linking to the object it
  //   belongs to (ex: "workout" on "workout_set"). None: first-class object
  parent?: string;
  // - records come from the stored models, not from a table:
  // - "models" (one record per model), "fields" (one record per field),
  // - "json" (one record per model w/ the whole model in a JSON field)
  dataSource?: "models" | "fields" | "json";
  // - data fetched from an outside source (ex: GitHub repos of a user), to
  //   refresh the records ("Fetch from GitHub")
  source?: { fetch: string; params?: Record<string, string>; label?: string };
  // - actions in the menu of a record (ex: "Add to playlist")
  actions?: ModelAction[];
}

// - layout of the Browse and Edit views: panels and tabs. A field of a panel
//   is its id, or { id, width } when narrower (columns of a grid of 12)
export type LayoutField = string | { id: string; width?: number };

export interface LayoutItem {
  id?: string;
  /** "panel": fields (default); "tab": starts a tab (w/ the panels after it) */
  type?: "panel" | "tab";
  label?: string;
  title?: string;
  width?: number;
  help?: string;
  header?: string;
  footer?: string;
  fields?: LayoutField[];
}

export interface ModelUI extends ModelBase {
  oid?: string | number;
  position?: number;
  defaultViewMany?: string;
  defaultViewOne?: string;
  // - page a record opens from the List and Cards views, instead of its
  //   Browse view (ex: "/dashboards/{id}")
  recordUrl?: string;
  titleFunction?: string | null | ((d: any) => string);
  fields: FieldUI[];
  layout?: LayoutItem[];
  collections?: CollectionUI[];
}

export interface ModelDB extends ModelBase {
  pKey?: string;
  table?: string;
  fields: FieldDB[];
  collections?: CollectionDB[];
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
  layout?: LayoutItem[];
  collections?: Collection[];
  help?: string;
  searchFields?: string[];
  schemaTable?: string;
  fieldsH?: Record<string, Field>;
  collecsH?: Record<string, Collection>;
  _prepared?: boolean;
}
