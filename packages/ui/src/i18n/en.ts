/*
    Metamorphe UI :: Localized strings in ENGLISH
    (c) 2026 Olivier Giulieri
    https://github.com/evoluteur/metamorphe
*/

export const locale = "en-US";
export const language = "English";

export const i18n_nav: Record<string, string> = {
  // fetchingModels: "Fetching models...",
  loading: "Fetching data...",
  skip: "Skip navigation",
  myApps: "My Apps",
  admin: "Admin",
  adminIntro: "Administration of Metamorphe.",
  dashboards: "Dashboards",
  dashboardsIntro: "Dashboards: graphs of the apps on one page.",
  favorites: "Favorites",
  allFavorites: "All favorites",
  selections: "Selections",
  allSelections: "All selections",
  handpicked: "Handpicked",
  allHandpicked: "All handpicked",
  // - sitemap icon of the top bar: menu of the apps, favorites...
  goTo: "Go to",
  filterApps: "Filter apps",
  noMatch: "No match",
  collapseNav: "Collapse menu",
  expandNav: "Expand menu",
  // - menu group of the models w/o a world
  otherApps: "Other",
  // - menu (⋮) of the sections (worlds) of the menu
  sectionMenu: "Section menu",
  addSection: "Add Section",
  rename: "Rename",
  delete: "Delete",
  sectionName: "Section name",
  newSection: "New section",
  renameSection: "Rename section",
  deleteSection: "Delete section",
  deleteSectionMsg:
    'Delete the section "{0}"? Its apps ({1}) are not deleted, they go to "Other".',
  sectionExists: 'The section "{0}" already exists.',
  sectionSaved: "Section saved.",
};

// --- toolbar & buttons for actions ---
export const i18n_actions: Record<string, string> = {
  object: "Object",
  field: "Field",
  openPage: "Open the page of this {0}",
  browse: "Browse",
  edit: "Edit",
  new: "New",
  newEntity: "New {0}", // 'New Item',
  addEntity: "Add {0}",
  export1: "Export",
  export: "Export",
  csvData: "CSV data",
  jsonData: "JSON data",
  appModel: "App model",
  manyFields: "List and Cards fields",
  // import: 'Import',
  massUpdate: "Mass update",
  addValue: "Add",
  designer: "Designer",
  editLayout: "Edit layout",
  editView: "Edit this view",
  customViews: "Custom views",
  switchTo: "Switch to {0}",
  views: "Views",
  editField: "Edit field",
  newField: "New field",
  removeValue: "Remove value",
  expend: "Expend",
  collapse: "Collapse",
  delete1: "Delete",
  duplicate: "Duplicate",
  close: "Close",
  duplicated: "{0} duplicated.",
  moreActions: "More actions",
  json: "JSON",
  form: "Form",
  jsonView: "Edit as",
  jsonInvalid: "Fix the JSON to see the form.",
  copy: "Copy",
  copied: "Copied to the clipboard.",
  // bAll: 'All',
  list: "List",
  cards: "Cards",
  calendar: "Calendar",
  // bJSON: 'JSON',
  filter: "Filter",
  // bScatter:'Scatter',
  graph: "Graph",
  charts: "Dashboard", // 'Charts',
  overview: "Overview",
  // print: 'Print',
  stats: "Stats",
  network: "Relationships",
  activity: "Activity",
  save: "Save",
  fetchFrom: "Fetch from {0}",
  fetching: "Fetching from {0}...",
  fetched: "{0} added, {1} updated.",
  // - "addTo" actions of the models (ex: "Add to playlist")
  addTo: "Add to…",
  addedTo: 'Added to "{0}".',
  alreadyIn: 'Already in "{0}".',
  noLists: "(none yet)",
  source: "source",
  ok: "OK",
  cancel: "Cancel",
  openUrl: "Open link in a new tab",
  sendEmail: "Send email",
  search: "Search...",
  searchX: "Search {0}...",

  // --- navigation/pagination ---
  prev: "Previous",
  next: "Next",

  // --- upsert feedback ---
  deleted: "{0} deleted.",
  updated: "{0} updated.",
  added: "New {0} added.",
  // downloadingCSV: "Downloading CSV export.",
};

// --- filters bar (List & Cards views) ---
export const i18n_filters: Record<string, string> = {
  addFilter: "Add filter",
  pickedRecords: "Records",
  addToSelections: "Save filters as selection",
  selectionOf: "Filters of {0}",
  selectionName: "Name",
  selectionDesc: "Description",
  selectionAdded: 'Selection "{0}" added.',
  selections: "Selections",
  // - handpicked lists of the object: filter by their records
  handpicked: "Handpicked",
  // - several selections: all of them (AND) or any of them (OR)
  selectionsOp: "Combine the selections",
  and: "AND",
  or: "OR",
  orWord: "or",
  matchAll: "All of them (AND)",
  matchAny: "Any of them (OR)",
  title: "Filter",
  fields: "Fields",
  removeThis: "Remove filter",
  // - filters which are not fields
  favorite: "Favorite",
  comments: "Comments",
  createdAt: "Created",
  updatedAt: "Updated",
  createdBy: "Created by",
  updatedBy: "Updated by",
  clear: "Clear",
  clearAll: "Clear all",
  field: "Field",
  operator: "Condition",
  value: "Value",
  apply: "Apply",
  remove: "Remove",
  removeFilter: "Remove filter on {0}",
  clearSearch: "Clear search",
  searchValues: "Search...",
  noMatch: "No match.",
  noValues: "No values available.",
  // - "Created by" and "Updated by" w/o users ({0}: the records, ex: "artists")
  noCreator: "No one is recorded as having created these {0}.",
  // noCreator: "No creator recorded.",
  noEditor: "No one is recorded as having updated these {0}.",
  // noEditor: "No editor recorded.",
  advanced: "Advanced filter",
  // - operators
  eq: "=",
  ne: "≠",
  gt: ">",
  gte: "≥",
  lt: "<",
  lte: "≤",
  ct: "contains",
  nct: "doesn't contain",
  sw: "starts with",
  fw: "ends with",
  in: "is any of",
  "1": "is true",
  "0": "is false",
  null: "is empty",
  nn: "is not empty",
  bw: "is between",
  bt: "is between",
  // - values of "is between"
  valueFrom: "From",
  valueTo: "To",
};

// --- status ---
export const i18n_msg: Record<string, string> = {
  noResults: "No results",
  // - rows checked in the List view
  selectRow: "Select",
  selectAll: "Select all",
  selectedN: "{0} selected",
  clearSelection: "Clear the selection",
  deleteManyConfirmation: "Do you really want to delete these {0} {1}?",
  deleteManyNotAll: "{0} {1} not deleted (not found or not allowed).",
  cardsTitle: "{0} Cards", // 0=entities
  empty: "You do not have any {0}.", // 0=entities
  emptyTitle: "No {0} yet", // 0=entities
  emptyHint: "Records you add will show up here.",
  noData: "No {0} found.", // 0=entities
  noMatchTitle: "No {0} match", // 0=entities
  clearFilters: "Clear filters",
  addTheFirst: "Create the first {0}",
  newCriteria: "Please check  spelling or use different filter criteria.",
  newCriteriaOf:
    "None of your {1} {0} match. Check the spelling or use different filters.", // 0=entities, 1=number of records
  loading: "Loading data...",
  confirmLeave: "Your work is not saved! Are you sure you want to leave?",
  range: "{0} to {1} of {2} {3}", // 0=rangeBegin, 1=rangeEnd, 2=mSize, 3=entities'
  aToBOfC: "{0} of {1} {2}", // 0=mSize, 1=totSize, 2=entities'
  added: 'New {0} "{1}" added.',
  updated: '{0} "{1}" updated.',
  deleted: '{0} "{1}" deleted.',
  noUpdate: "No update necessary.",
  // deleteSelectionConfirmation: 'Do you really want to delete the selected {0}?',
  deleteConfirmation: "Do you really want to delete this {0}?",
  delete: "Delete {0}?",
};

// --- validation ---
export const i18n_validation: Record<string, string> = {
  incomplete: "Incomplete or invalid information.",
  invalid: "Invalid format.",
  // invalidList: '{0} values in "{1}" are invalid.',
  // invalidList1: '1 value in "{1}" is invalid.',
  empty: '"{0}" must have a value.',
  email: '"{0}" must be a valid email formatted like "name@domain.com".',
  integer: '"{0}" must only use numbers.',
  decimal: '"{0}" must be a valid decimal numbers.',
  money: '"{0}" must be a valid number.',
  date: '"{0}" must be a valid date, format must be "MM/DD/YYYY" like "12/24/2023".',
  time: '"{0}" must be a valid date/time, format must be "hh:mm AM/PM" like "10:30 AM".',
  json: '"{0}" must be a valid JSON expression like "{"a": 1}".',
  max: '"{0}" must be smaller or equal to {1}.',
  min: '"{0}" must be greater or equal to {1}.',
  maxLength: '"{0}" must be {1} characters long maximum.',
  minLength: '"{0}" must be at least {1} characters long.',
  minMaxLength: '"{0}" must be between {1} and {2} characters long.',
  regExp: '"{0}" is not of the expected format.',
};

// --- upload ---
export const i18n_upload: Record<string, string> = {
  "too-many-files": "Not possible to import multiple files.",
  "file-invalid-type": "File type must be {0}.",
  "file-too-large": "Maximum file size is {0}.",
  remove: "Remove",
  removeImage: "Remove image",
  // remove_document: "Remove document",
  dropFile: "Drop the file here, or click to select the file to upload.",
  dropFileActive: "Drop the file here...",
};

// --- charts ---
export const i18n_charts: Record<string, string> = {
  countOf: "Number of {0}",
  dash: "{0} Dashboard",
  nocharts: "No default charts, the object doesn't have numeric fields.",
  total: "Total",
  noData: "No data",
  objectByField: "{0} by {1}",
  emptyData: "The query returned no results.",
  pie: "Pie",
  bars: "Bars",
  table: "Table",
  chartType: "Type of graph",
  other: "Other",
  drillList: "See the {0} in the list",
  drillMore: "First {0} of {1}.",
  percentage: "Percentage",
  count: "Count",
};

// --- page "Graph" (Dashboards section) ---
// --- view Calendar (records by a date field, on a month grid) ---
export const i18n_calendar: Record<string, string> = {
  title: "{0} Calendar",
  prev: "Previous month",
  next: "Next month",
  today: "Today",
  by: "By",
  more: "+{0} more",
  addOn: "New on {0}",
  none: "Nothing this month.",
  noDate: "No date field to show the records by.",
  tooMany: "Too many records this month: not all are shown (filter them).",
};

export const i18n_graph: Record<string, string> = {
  title: "Graph",
  intro: "Pick an app, an object and a field to see it as a graph.",
  world: "App",
  object: "Object",
  field: "Group by",
  objectTitle: "{0} Graph",
  splitBy: "Split by",
  addSplit: "Split by another field",
  splitNone: "(none)",
  // - last choice of the fields: the network of the app
  network: "Network",
  networkTitle: "{0} Network",
  noObjects: "No objects w/ fields to chart.",
  addToDashboard: "Add to Dashboard",
  newDashboard: "New dashboard...",
  newDashboardTitle: "New dashboard",
  name: "Name",
  description: "Description",
  added: 'Graph added to the dashboard "{0}".',
};

// --- one dashboard (its graphs) ---
export const i18n_dashboard: Record<string, string> = {
  addGraph: "Add a graph",
  addGraphMore: "More options (Graph page)...",
  byField: "by {0}",
  edit: "Edit",
  empty: "No graphs yet: add one from the page Graph.",
  notFound: "Dashboard not found.",
  notSetUp: "Dashboards are not set up (models dashboard and dashboard_graph).",
  badGraph: 'Unknown object or field: "{0}" / "{1}".',
  setup: "Set up the dashboard",
  removeGraph: 'Remove "{0}"',
  saved: "Dashboard saved.",
  width: "Width of {0}",
  graphTitle: "Title of the graph",
  setupHelp:
    "Drag the graphs to move them, drag their right edge to resize them, click their title to rename them, x to remove them. Save to keep the changes.",
};

// --- comments ---
export const i18n_comments: Record<string, string> = {
  comment: "comment",
  comments: "comments",
  title: "Comments",
  placeholder: "Add a comment...",
  add: "Post Comment",
  empty: "No comments yet.",
  addFirst: "Add a comment.",
  count1: "1 comment",
  count: "{0} comments",
  edit1: "Edit comment",
  edited: "edited",
  editedAt: "Edited {0}",
  save: "Save",
  edited1: "Comment updated.",
  delete1: "Delete comment",
  deleteConfirmation: "Delete this comment?",
  deleted: "Comment deleted.",
  anonymous: "Anonymous",
  loginToComment: "Log in to comment.",
};

// --- favorites (star next to the title of a record) ---
export const i18n_favorites: Record<string, string> = {
  add: "Add to favorites",
  remove: "Remove from favorites",
  sort: "Sort by favorites",
  favorite: "Favorite",
};

// --- chat w/ Claude ---
export const i18n_chat: Record<string, string> = {
  title: "Chat",
  intro: "Ask Claude about your data, change it, or create apps.",
  placeholder: "Ask anything about your data...",
  send: "Send",
  resize: "Drag to resize the message box",
  newChat: "New chat",
  inline: "Dock beside the page",
  floating: "Float over the page",
  close: "Close the chat",
  open: "Chat with Claude",
  thinking: "Claude is thinking...",
  you: "You",
  claude: "Claude",
  tool: "Used {0}",
  confirm: "Confirm",
  cancel: "Cancel",
  editInForm: "Edit in form",
  yes: "Yes, go ahead w/ this one: {0}",
  no: "No, cancel this one (keep the others proposed): {0}",
  proposed: "Proposed change",
  ex1: "What apps do I have?",
  ex2: "Which of my to-dos are late?",
  ex3: "Chart my restaurants by cuisine.",
};

// --- tags of records ---
export const i18n_tags: Record<string, string> = {
  title: "Tags",
  tag: "Tag",
  add: "Add tag",
  placeholder: "+ tag",
  remove: "Remove tag {0}",
  show: "Records tagged {0}",
};

export const i18n_network: Record<string, string> = {
  page: "Relationships",
  title: "{0} Relationships",
  searchAll: "Search all objects...",
  objects: "Objects",
  object: "Object",
  hideObject: "Hide {0}",
  showObject: "Show {0}",
  empty: "No objects to show.",
  world: "World",
  lov: "Field pointing to an object",
  collection: "Collection",
  tags: "Tags (records linked to their tags)",
  // - records shown / all the records of the objects shown
  // - {0}: "114", or "50 / 114" when not all are shown
  records: "{0} records",
  recordsMax: "{0} records (max {1} per object)",
  help: "Dots are records. Drag to move, scroll to zoom, click to open.",
};

export const i18n_stats: Record<string, string> = {
  metaCount: "{0} records · {1} fields",
  collecsCount: ", {0} collections",
  statsTitle: "{0} Stats",
  weekUpdates: " records added or updated this week",
  lastUpdate: "Last update",
  firstInsert: "First insert",
  totalComments: "Number of comments",
  total: "Total",
  nulls: "Nulls",
  cardinality: "List items", // "Cardinality",
  moreItems: "and {0} more...",
  avg: "Average",
  stddev: "Std. deviation",
  variance: "Variance",
  min: "Minimum",
  max: "Maximum",
  minLength: "Min. length",
  maxLength: "Max. length",
  sum: "Sum", // "Total", ?
  noFit: "The data doesn't have any numeric fields necessary for stats.",
  fields: "Fields",
  noData: "No data",
  emptyData: "The query returned no results.",
};

export const i18n_activity: Record<string, string> = {
  activitySince: "My {0} activity since {1}.", // {0} = model.namePlural, {1} = startDate
  lastViewed: "Last viewed {0}",
  mostViewed: "Most viewed {0}",
  noActivity: "No activity recorded yet.",
  views0: "never viewed",
  views1: "1 view",
  viewsN: `{0} views`,
  updated: "Last update",
  created: "Creation date",
  updatedX: "Updated {0}",
  createdX: "Created {0}",
  byX: " by {0}",
};

export const i18n_errors: Record<string, string> = {
  error: "Error",
  serverError: "Server Error",
  badId: 'No data found for id="{0}".',
  badEntity: 'Model "{0}" not found.',
  badView: 'Custom view "{0}" not found.',
  viewOtherRecord: "The view can only change the record it shows.",
  viewNoFields: "No field of the object to change.",
  badUpload: "Error uploading file.",
  badDelete: "Couldn't delete {0}.",
  notAllowed: "Not allowed",
  roleNeeded: "This page needs the {0} role.",
  modelsError:
    "Could not get the models from the server. Check that metamorphe/api is running and its database has the models.",
};

// --- "Handpick" (Browse and Edit views) ---
export const i18n_handpick: Record<string, string> = {
  addTo: "Handpick",
  newList: "New handpicked list",
  newListItem: "New handpicked list",
  name: "Name",
  description: "Description",
  added: 'Added to "{0}".',
  already: 'Already in "{0}".',
};

// --- Designer (models stored on the server) ---
export const i18n_setup: Record<string, string> = {
  title: "Install apps",
  intro:
    "Pick the apps to build from the library of templates. Their objects and tables are created in the database, w/ sample data if you want it.",
  sampleData: "Add sample data",
  create: "Create {0} apps",
  createOne: "Create 1 app",
  creating: "Creating the apps...",
  pickOne: "Pick at least one app.",
  installed: "Installed",
  partly: "Partly installed",
  objects: "Objects",
  rows: "{0} sample records",
  needs: "Also creates: {0}",
  empty:
    'No templates in the library. Run "npm run codegen:templates" in packages/models.',
  done: "Done",
  created: "{0} created",
  exists: "{0} already there",
  failed: "{0}: {1}",
  withRows: "{0} created w/ {1} records",
  open: "Open",
  more: "Create more apps",
  welcome: "Welcome to Metamorphe",
  welcomeText: "No apps yet. Start by picking a few apps from the templates.",
  start: "Create apps",
  all: "All",
  appName: "App name (optional)",
  newName: "Name of the new app",
  newTables: "New tables (its own data)",
  sameTables: "Same tables (shared data)",
  nameNeeded: '"{0}" is already installed: give the new app a name.',
  paramNeeded: '"{0}" is needed for "{1}".',
};

export const i18n_mapTable: Record<string, string> = {
  title: "Map a database table",
  intro:
    "Creates a model for a database table that is already in the database. Its columns become fields, its foreign keys lists of values. The data is kept: the columns the app needs (dates, owner, visibility) are added, existing rows are public.",
  table: "Table",
  choose: "Choose a table...",
  notMapped: "Not mapped yet",
  mapped: "Already used by a model",
  usedBy: "used by {0}",
  view: "view",
  noTables: "No tables in the database (besides the tables of the app).",
  alreadyMapped:
    "This table is already used by: {0}. A second model on it is possible.",
  pKey: "Primary key",
  refers: "list of {0}",
  check: "Check",
  create: "Create the model",
  created: 'Model "{0}" created.',
  open: "Open {0}",
  edit: "Edit the model",
  another: "Map another table",
  titleField: "Title",
  noFields: "Select at least one field",
};

export const i18n_import: Record<string, string> = {
  title: "Upload file",
  intro:
    "Creates an object (model and table) from a CSV or JSON file, then adds its records (up to {0}). CSV: the first line has the column names. JSON: a list of objects, their keys become the fields.",
  chooseFile: "Choose a CSV or JSON file",
  dropHint: "or drop it here",
  readError: "This file could not be read (CSV, or JSON w/ a list of records).",
  empty: "This file has no data rows.",
  tooMany: "This file has {0} rows, the limit is {1}.",
  summary: "{0} rows, {1} columns, separated by {2}",
  summaryJson: "{0} records, {1} keys (JSON)",
  object: "Object",
  id: "Id",
  idHelp: "Letters, digits and _ (also the name of the table)",
  name: "Name",
  namePlural: "Name (plural)",
  world: "World (menu group)",
  worldHelp: "Optional",
  fields: "Fields",
  include: "Import",
  column: "Column",
  label: "Label",
  fieldId: "Field id",
  type: "Type",
  examples: "Examples",
  lovValues: "{0} values",
  lovType: "lov (dropdown)",
  idInvalid: "Not a valid id",
  idExists: "An object with this id already exists",
  idDuplicate: "Used by another field",
  nameMissing: "Name and name plural are required",
  noFields: "Select at least one field",
  labelMissing: "A label is required",
  doImport: "Import {0} records",
  importing: "Creating the object and adding records... {0} of {1}",
  done: "{0} of {1} records imported.",
  failed: "{0} records could not be added (rows {1}).",
  open: "Open {0}",
  another: "Import another file",
  saveError: "The object could not be created.",
  // - link: Google Sheet, CSV or JSON
  sheetTitle: "Sheet or link",
  sheetIntro:
    "Creates an object (model and table) from a Google Sheet or a CSV or JSON file on the web, then adds its rows as records (up to {0}). The first row has the column names. Keep it in sync to get the new and changed rows later.",
  sheetUrl: "Link (Google Sheet, CSV or JSON)",
  sheetLoad: "Load",
  sheetLoading: "Loading...",
  sheetHelp:
    'Google Sheet: shared as "Anyone with the link can view", the tab in the link is imported (default: the first one). GitHub file pages work too.',
  sheetInvalid: "This is not a valid http(s) link.",
  sheetError: "The link could not be read.",
  sheetAnother: "Import another link",
  sync: "Keep in sync with {0}",
  syncHelp:
    'Adds "Fetch from {0}" to the menu of the views: new rows are added, changed rows updated (matched by "{1}"). Records are never deleted.',
  syncDone:
    'To get the new and changed rows later: "Fetch from {0}" in the menu of the views.',
};

export const i18n_designer: Record<string, string> = {
  title: "Designer",
  models: "Models",
  exportModels: "Export models",
  customViews: "Custom views",
  exported: "{0} models exported.",
  exportData: "Export data",
  exportedData: "{0} records of {1} objects exported.",
  exportDataErrors: "Not exported: {0}.",
  importModels: "Import models",
  importing: "Importing models...",
  importDone: "Models imported.",
  importErrors: "{0} models could not be imported.",
  noId: "no id",
  import_created: "created",
  import_updated: "updated",
  import_unchanged: "unchanged",
  import_skipped: "skipped (part of the Designer)",
  import_error: "not imported",
  importCsv: "Create app from CSV or JSON file",
  importSheet: "Import a Google Sheet or a link",
  intro:
    "Models stored on the server. Changes apply right away: new fields add columns to the tables (nothing is ever dropped).",
  notFromServer: "Models could not be loaded from the server.",
  newModel: "New model",
  editModel: "Edit model",
  model: "Model",
  id: "Id",
  table: "Table",
  fields: "Fields",
  version: "Version",
  updated: "Last saved",
  active: "Active",
  check: "Check changes",
  save: "Save",
  saved: 'Model "{0}" saved (version {1}).',
  created: 'Model "{0}" created.',
  deleted: 'Model "{0}" deleted.',
  delete: "Delete model",
  deleteConfirm:
    'Delete model "{0}"? Its table and data are kept in the database.',
  invalidJSON: "Invalid JSON5: {0}",
  noChanges: "No changes to the database.",
  sqlTitle: "Changes to the database",
  sqlCount: "Changes to the database ({0})",
  warnings: "Warnings",
  errors: "Errors",
  history: "History",
  loadVersion: "Load version...",
  versionLoaded:
    "Version {0} loaded in the editor. Save to make it the current version.",
  conflict:
    "This model was changed by someone else. Reload it to get the latest version.",
  reload: "Reload",
  viewData: "View data",
  json: "JSON5",
  checking: "Checking...",
};

export const i18n_home: Record<string, string> = {
  tagline: "Your database. Any AI. Any shape.",
  intro:
    "Describe what you want to track, and Claude builds the app (database, forms, charts and API) in your own PostgreSQL. Use it from the built-in chat or any MCP client, and nothing changes until you confirm.",
  // - the 3 pillars (under the tagline)
  shapeTitle: "Shape",
  shape:
    'Describe an app and Claude builds it: database, forms, charts and API. Change it anytime by asking ("add a rating to my books") or in the Designer.',
  socializeTitle: "Share",
  socialize:
    "Invite users with roles, choose who sees each record (private, team or public), and comment, tag or star any record.",
  exploreTitle: "Explore",
  explore:
    "Search, charts and stats on your data, and the network of how your apps link to each other.",
  // - comparison w/ an app written from scratch
  lessTitle: "One model instead of a code base",
  lessIntro:
    "To write for a mini CRM (3 objects, 35 fields, 2 links between objects):",
  lessWith: "With Metamorphe",
  lessWithout: "From scratch",
  lessModels: "Models / database",
  lessApi: "API",
  lessUi: "UI",
  lessTests: "Tests",
  lessTotal: "Total",
  lessWithModels: "~450 lines",
  lessWithoutModels: "~150 lines",
  lessWithoutApi: "~1,300 lines",
  lessWithoutUi: "~2,700 lines",
  lessWithoutTests: "~1,000 lines",
  lessWithTotal: "~450 lines of data",
  lessWithoutTotal: "~5,000 lines of code",
  lessNote:
    "About 10× less, and it is a description, not code: checked by the server, editable in the Designer. Matching everything Metamorphe adds (Cards, Charts, Stats, comments, tags, imports, roles...) means ~50× more code. Estimates.",
};

export const i18n_404: Record<string, string> = {
  title: "404 - Page Not Found",
  badRoute: "Invalid route",
  msg: "Oops! The page you are looking for isn't here.",
};
// --- users (admin) ---
export const i18n_users: Record<string, string> = {
  title: "Users",
  intro:
    "People who can log in, and what they can do: viewer (read), editor (also add, edit, and delete records), designer (also edit models: Designer, templates, imports), admin (also users, admin apps, mass update).",
  newUser: "New user",
  email: "Email",
  name: "Name",
  role: "Role",
  active: "Active",
  lastLogin: "Last login",
  never: "never",
  password: "Password",
  passwordHelp: "Leave empty to generate one.",
  create: "Create",
  cancel: "Cancel",
  newPassword: "New password",
  delete: "Delete",
  deleteConfirm: 'Delete the user "{0}"? Their login ends right away.',
  you: "you",
  created: 'User "{0}" created.',
  updated: 'User "{0}" updated.',
  deleted: 'User "{0}" deleted.',
  passwordShown:
    'Password for "{0}": {1} (shown only once: copy it now, and send it to the user safely).',
  viewer: "viewer",
  editor: "editor",
  designer: "designer",
  admin: "admin",
};

// --- visibility of records ---
export const i18n_visibility: Record<string, string> = {
  label: "Visibility",
  private: "Private",
  managed: "Team", // - value "managed" in the database
  public: "Public",
  privateHelp: "Only you (and admins) can see it.",
  managedHelp: "You, editors and admins can see and change it.",
  publicHelp: "Everyone can see it. You, editors and admins can change it.",
  onlyOwner: "Only the owner (or an admin) can change who can see it.",
  change: "Change who can see it",
};

// --- visibility of the apps (models) ---
export const i18n_appVisibility: Record<string, string> = {
  label: "Who can see the app",
  privateHelp: "Only you (and admins) can see this app.",
  managedHelp: "You, designers and admins can see this app.",
  publicHelp: "Everyone can see this app.",
  onlyOwner: "Only the owner of the app (or an admin) can change who sees it.",
  changed: "{0} is now {1}.",
};

// --- login ---
export const i18n_login: Record<string, string> = {
  title: "Login",
  intro: "Log in to use the apps.",
  email: "Email or name",
  password: "Password",
  btnLogin: "Log in",
  loggingIn: "Logging in...",
  logout: "Log out",
  login: "Log in",
  required: "Email (or name) and password are required.",
  invalid: "Invalid login or password.",
  or: "or",
  googleInvalid: "Google login failed.",
  googleNoScript: "Can't load Google sign-in.",
  noServer: "Can't reach the server",
  serverError: "Server error ({0})",
  userMenu: "Account menu",
  preferences: "Preferences",
  profile: "Profile",
};

// --- preferences ---
export const i18n_prefs: Record<string, string> = {
  title: "Preferences",
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  avatarColor: "Avatar color",
  pageSize: "Records per page (lists and cards)",
  collecOpen: "Records of a collection (Edit view) open",
  collecPanel: "In a side panel",
  collecPage: "On their page",
  profile: "Profile",
  name: "Name",
  about: "About you",
  homepage: "Home page",
  linkedin: "LinkedIn",
  github: "GitHub",
  save: "Save",
  saved: "Profile saved.",
  login: "Log in to edit your profile.",
};

// --- Designer page "OpenAPI" ---
export const i18n_openapi: Record<string, string> = {
  title: "OpenAPI",
  intro:
    "The OpenAPI spec of the REST API, generated from the models: the endpoints of each object (lists, records, charts, stats, comments...) and the schemas of their records. Choose the objects, then download the spec (openapi.json) or copy it.",
  objects: "Objects",
  all: "All",
  none: "None",
  other: "Other",
  noObjects: "Select at least one object.",
  summary: "{0} objects, {1} paths",
  download: "Download openapi.json",
  copy: "Copy",
  copied: "OpenAPI spec copied to the clipboard.",
  copyError: "Couldn't copy the spec.",
  docs: "Swagger",
};

// --- Designer pages "Export models" and "Export data" ---
export const i18n_export: Record<string, string> = {
  modelsTitle: "Export models",
  dataTitle: "Export data",
  modelsIntro:
    'The models of the objects, as stored on the server (JSON). Choose the objects, check the preview, then download the file. It can be imported back with "Import models (JSON)".',
  dataIntro:
    "The records of the objects, in one JSON file (by object id). Choose the objects, check the preview, then download the file.",
  objects: "Objects",
  all: "All",
  none: "None",
  other: "Other",
  noObjects: "Select at least one object.",
  modelsSummary: "{0} models",
  dataSummary: "{0} objects, {1} records",
  download: "Download",
  exporting: "Exporting...",
  preview: "Preview",
  dataPreview: "Preview: the first {0} records of each object",
};

// --- Designer page "Specifications" ---
export const i18n_specs: Record<string, string> = {
  title: "Specifications",
  intro:
    "Documentation of the models and of the database, generated from the models: the objects, their tables and columns, the types of the fields, the lists of values, and the links between objects. The REST API is documented in OpenAPI.",
  print: "Print / save as PDF",
  contents: "Contents",
  other: "Other",
  database: "Database",
  systemColumns: "Columns of every table",
  sharedTables: "Tables shared by all the objects",
  colId: "Key of the record",
  colCreated: "When the record was created",
  colUpdated: "When the record was last changed",
  colCreatedBy: "Who created the record (user id)",
  colUpdatedBy: "Who last changed the record (user id)",
  colVisibility: "Who can see the record: private, managed (team), public",
  sharedModel: "The models (one JSON document per object)",
  sharedHistory: "The versions of the models",
  sharedComment: "Comments on the records of any object",
  sharedFavorite: "Favorites of the users",
  sharedTag: "Tags on the records of any object",
  object: "Object",
  table: "table",
  key: "key",
  fields: "fields",
  version: "version",
  softDelete: "soft delete",
  field: "Field",
  id: "Id",
  column: "Column",
  type: "Type",
  required: "Required",
  details: "Details",
  minLength: "min. length",
  maxLength: "max. length",
  unique: "unique",
  pii: "personal info (anonymized)",
  readOnly: "read only",
  titleField: "title of the records",
  linksTo: "Links to",
  linkedFrom: "Linked from",
  collection: "Collection",
};

// --- Browse view ---
export const i18n_browse: Record<string, string> = {
  yes: "Yes",
  no: "No",
};

// --- "Edit layout" mode of Browse and Edit ---
export const i18n_layout: Record<string, string> = {
  help: "Drag fields to move them, drag their right edge to resize them. Drag panels to move them, their right edge to resize them.",
  width: "Width of {0}",
  saved: "Layout saved.",
  addPanel: "Add a panel",
  movePanel: "Drag to move the panel",
  panelWidth: "Width of the panel {0}",
  removePanel: "Remove this panel (empty)",
  newPanel: "New panel",
  panelAdded: "Panel added. Drag fields into it, then save the layout.",
  panelName: "Name of the panel",
  renamePanel: "Click to rename the panel",
  untitled: "(no title)",
  dropHere: "Drop fields here",
};

// --- "Edit field" of Browse and Edit: the side panel of a field ---
// --- "Designer > List and Cards fields": side panel of the list ---
export const i18n_manyFields: Record<string, string> = {
  title: "List and Cards fields",
  id: "Id",
  label: "Label",
  inMany: "Shown",
  save: "Save",
  saved: "Fields of the List and Cards saved.",
  noneShown: "Show at least one field.",
};

export const i18n_fieldsMode: Record<string, string> = {
  title: "Field: {0}",
  newTitle: "New field",
};

// --- mass update view ---
export const i18n_massUpdate: Record<string, string> = {
  field: "Field to change",
  addField: "Change another field",
  removeField: "Remove this change",
  operation: "Change",
  value: "Value",
  replaceWith: "Replace with",
  records: "Records to update",
  preview: "Preview of the first {0}",
  change: "Change",
  willChange: "{0} will change",
  unchanged: "unchanged",
  title: "Title",
  matching: "{0} of {1} {2} ({3}%) selected",
  none: "No records match.",
  apply: "Update {0}",
  confirmTitle: "Confirm mass update",
  confirm: "{0} will be changed:",
  confirmWarn: "This cannot be undone. Continue?",
  done: "{0} updated.",
  failed: "Couldn't update the records.",
  noFields: "No field can be changed.",
  // - operations
  set: "Set to a value",
  clear: "Clear",
  toggle: "Toggle (true/false)",
  upper: "UPPERCASE",
  lower: "lowercase",
  capitalize: "Capitalize Each Word",
  trim: "Trim spaces",
  prefix: "Add before",
  suffix: "Add after",
  replace: "Find and replace",
  add: "Add a number",
  multiply: "Multiply by",
  round: "Round (decimals)",
  shiftDays: "Shift by days (+/-)",
  yes: "Yes",
  no: "No",
};

// --- Compare view (records side by side) ---
export const i18n_compare: Record<string, string> = {
  title: "Compare {0}",
  back: "Back",
  compare: "Compare",
  compareMax: "Compare (up to {0} records)",
  diffOnly: "Differences only",
  nbDiff: "{0} fields w/ different values",
  noDiff: "No differences.",
  pickRecords: "Check 2 to 5 rows in the list to compare them.",
  noModel: "Unknown object.",
  sortBy: "Sort by {0}",
  compareRows: "Compare the first {0}",
  graphOf: "Graph of",
};

const allStrings = {
  i18n_compare,
  locale,
  language,
  i18n_nav,
  i18n_actions,
  i18n_msg,
  i18n_filters,
  i18n_massUpdate,
  i18n_layout,
  i18n_browse,
  i18n_openapi,
  i18n_export,
  i18n_specs,
  i18n_fieldsMode,
  i18n_manyFields,
  i18n_validation,
  i18n_charts,
  i18n_graph,
  i18n_calendar,
  i18n_dashboard,
  i18n_comments,
  i18n_favorites,
  i18n_tags,
  i18n_chat,
  i18n_network,
  i18n_stats,
  i18n_activity,
  i18n_upload,
  i18n_errors,
  i18n_home,
  i18n_404,
  i18n_import,
  i18n_designer,
  i18n_mapTable,
  i18n_setup,
  i18n_handpick,
  i18n_login,
  i18n_prefs,
  i18n_users,
  i18n_visibility,
  i18n_appVisibility,
};

export default allStrings;
