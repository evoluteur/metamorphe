/*
  @metamorphe/ui :: types/model.ts

  Types for the Evolutility metamodel (models, fields, layout, collections).
  https://github.com/evoluteur/metamorphe
*/

export type FieldType =
  | "text"
  | "textmultiline"
  | "markdown"
  | "boolean"
  | "integer"
  | "decimal"
  | "money"
  | "date"
  | "time"
  | "lov"
  | "email"
  | "image"
  | "document"
  | "url"
  | "color"
  | "json";

// - Value of a field of type "lov"
// - who can see a record
export type Visibility = "private" | "managed" | "public";

export interface LovValue {
  id: string | number;
  name?: string;
  icon?: string;
}

// - Item of a static (inlined) list of values
export interface LovListItem {
  id: string | number;
  text: string;
  icon?: string;
}

// - Generic record data (record shape is driven by the model, not known statically)
export type RecordData = Record<string, any> & { id?: number };

// - JSON Schema of the value of a field of type "json" (the subset used to
//   generate a form: see utils/jsonSchema.ts)
export interface JsonSchema {
  type?: string | string[];
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  enum?: (string | number)[];
  items?: JsonSchema;
  format?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  default?: unknown;
}

export interface Field {
  id: string;
  type: FieldType;
  // - many values of this type (array)
  isArray?: boolean;
  // - personally identifiable information: the API sends it anonymized
  pii?: boolean;
  label: string;
  /** Most characters of the text in the List and Cards views (0: no
   *  limit, default: config.cardMaxLength) */
  cardMaxLength?: number;
  labelShort?: string;
  labelEdit?: string;
  labelCharts?: string;
  required?: boolean;
  readOnly?: boolean;
  defaultValue?: unknown;
  max?: number;
  min?: number;
  maxLength?: number;
  minLength?: number;
  regExp?: string;
  inMany?: boolean;
  inSearch?: boolean;
  height?: number;
  format?: string;
  /** Input of the field in Edit ("slider": a number w/ min and max) */
  widget?: "slider";
  help?: string;
  noFilters?: boolean;
  /** Text field in charts (grouped by its values) */
  inCharts?: boolean;
  noCharts?: boolean;
  noStats?: boolean;
  chartType?: "bars" | "pie" | "table";
  list?: LovListItem[];
  // - JSON Schema of the value (type "json"): shown as a form
  schema?: JsonSchema;
  lovIcon?: boolean;
  lovColumn?: string;
  object?: string;
  fnValidate?: (field: Field, value: unknown) => string;
  // - DB props (models from the server)
  column?: string;
  lovTable?: string;
  // - field only used by the server (ignored by the UI) or only by the UI
  onlyDB?: boolean;
  onlyUI?: boolean;
}

// - field of a panel of the layout: its id, or { id, width } when narrower
//   (width: columns of a grid of 12)
export type LayoutField = string | { id: string; width?: number };

// - item of the layout of the Browse and Edit views (as in the model)
export interface LayoutItem {
  id?: string;
  /** "panel": fields; "tab": starts a tab (w/ the panels after it) */
  type?: "panel" | "tab";
  label?: string;
  title?: string;
  width?: number;
  help?: string;
  header?: string;
  footer?: string;
  fields?: LayoutField[];
}

// - panel of the layout of a prepared model (utils/moMaPrep): the ids of its
//   fields, and their widths (columns, when narrower than the panel)
export interface LayoutPanel extends Omit<LayoutItem, "fields"> {
  fields: string[];
  widths: Record<string, number>;
}

export interface Collection {
  id: string;
  title: string;
  object?: string;
  column?: string;
  order?: string;
  orderBy?: string;
  icon?: string;
  help?: string;
  header?: string;
  footer?: string;
  hideIfEmpty?: boolean;
  // - list of field ids, replaced in place w/ Field objects by moMaPrep
  fields: (string | Field)[];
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

export interface Model {
  id: string;
  title?: string;
  // - who can see the app, and its owner (from the server, when on)
  _visibility?: Visibility;
  _owner?: number | null;
  world?: string;
  name: string;
  namePlural: string;
  icon?: string;
  active?: boolean;
  position?: number;
  readOnly?: boolean;
  defaultViewMany?: "list" | "cards";
  defaultViewOne?: "browse" | "edit";
  // - page a record opens from the List and Cards views, instead of its
  //   Browse view, w/ "{id}" for the record id (ex: "/dashboards/{id}")
  recordUrl?: string;
  titleField?: string;
  titleFunction?: (data: RecordData) => string;
  fields: Field[];
  // - layout of the Browse and Edit views (panels and tabs)
  layout?: LayoutPanel[];
  collections?: Collection[];
  noCharts?: boolean;
  noStats?: boolean;
  noActivity?: boolean;
  // - deleted records are flagged as deleted (by the API), not removed
  softDelete?: boolean;
  // - second-class object: id of its lov field linking to the object it
  //   belongs to (ex: "workout" on "workout_set"). None: first-class object
  parent?: string;
  // - records come from the stored models, not from a table (Designer)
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

  // - computed at startup by utils/moMaPrep
  fieldsH: Record<string, Field>;
  _lovNoList?: string[];
  _prepared?: boolean;
  _preparedCollecs?: boolean;
}

// - Models as authored (before moMaPrep fills in fieldsH etc.)
export type ModelInput = Omit<Model, "fieldsH" | "titleField" | "layout"> & {
  fieldsH?: Record<string, Field>;
  titleField?: string;
  layout?: LayoutItem[];
};

export interface ChartDatum {
  id: string | number;
  label: string;
  value: number;
  /** Range of values (numbers, dates): from (included), to (excluded) */
  from?: string;
  to?: string;
  /** Value of the second field of the chart ("_by"), if any */
  byId?: string;
  byLabel?: string;
}

// - Field editors report changes either as a native-like change event
//   ({ target: { id, value } }, e.g. <input>, FieldDate, FieldUpload)
//   or as a selected value + meta ({ value, label }, { name }, e.g. FieldObject typeahead)
export interface FieldChangeEvent {
  target: {
    id: string;
    value?: unknown;
    checked?: boolean;
  };
}

export interface FieldChangeValue {
  value: string | number;
  label?: unknown;
}

// - Structurally compatible with React's ChangeEvent<HTMLInputElement | ...>
//   (target.id/value/checked), so native <input onChange> handlers satisfy this too.
export type FieldChangeArg = FieldChangeEvent | FieldChangeValue;

export type FieldOnChange = (
  evt: FieldChangeArg,
  meta?: { name: string },
) => void;
