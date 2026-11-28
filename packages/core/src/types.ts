/*!
 *  @metamorphe/core :: types.ts
 *  Types for the metamodel (models are stored in the database as JSON).
 *  https://github.com/evoluteur/metamorphe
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
  // - personally identifiable information: anonymized when sent
  pii?: boolean;
}

export interface Field extends FieldBase {
  // UI properties
  labelShort?: string;
  labelEdit?: string;
  labelCharts?: string;
  labelFalse?: string;
  labelTrue?: string;
  labelCards?: string;
  width?: number | string;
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
  // - records come from the stored models, not from a table (Designer):
  // - "models" (one record per model), "fields" (one record per field),
  // - "json" (one record per model w/ the whole model in a JSON field)
  dataSource?: "models" | "fields" | "json";
}

export interface Model extends ModelBase {
  oid?: string | number;
  position?: number;
  defaultViewMany?: string;
  defaultViewOne?: string;
  titleFunction?: string | null | ((d: any) => string);
  pKey?: string;
  table?: string;
  fields: Field[];
  groups?: unknown[];
  collections?: Collection[];
  help?: string;
  searchFields?: string[];
  schemaTable?: string;
  fieldsH?: Record<string, Field>;
  collecsH?: Record<string, Collection>;
  _prepared?: boolean;
}
