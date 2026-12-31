/*
    @metamorphe/ui :: config options
*/

interface Config {
  // - Path to the REST API
  apiPath: string;

  // - prefix run app in sub-directory (also define as "homepage" in package.json)
  baseName?: string;

  // - Path to uploaded files
  filesUrl: string;

  // - View shown at the object root url (ex: "/apps/todo/")
  entityRoot: "list" | "overview";

  // - Pagination
  pageSize: number;

  // - List and Cards: most characters of a text, cut at a word w/ "…"
  //   (0: no limit). Fields can have their own ("cardMaxLength").
  cardMaxLength: number;

  // - Network view: max number of records (dots) shown for each object
  //   (the server's maxPageSize must be at least as big)
  networkMaxRecords: number;

  // - Upload file (CSV or JSON import): max number of records in a file
  //   (records are added one request at a time)
  importMaxRows: number;

  // - Language
  locale: string;

  // - Data Caching
  useCache: boolean;
  cacheDuration: number; // time in seconds

  // - Timestamp columns updated_at and created_at w/ date of record creation and last update
  withTimestamp: boolean;
  // - "WhoIs" columns updated_by and created_by w/ userid of creator and last modifier
  withWhoIs: boolean;
  // - "visibility" of records: private, managed, public (w/ withWhoIs)
  withVisibility: boolean;
  // - Track last viewed record names in localstorage
  withActivity: boolean;
  // max number of activity records tracked
  activityListSize: number;
  // - Calendar view (models w/ a date field) in the views menus and icons
  withCalendar: boolean;

  // - Comments on records (community feature)
  withComments: boolean;
}

const config: Config = {
  // - Path to the REST API (evolutility-server-node)
  apiPath: "http://localhost:2000/api/v1/",

  // - prefix run app in sub-directory (also define as "homepage" in package.json)
  // baseName: "/evodemo/",

  // - Path to uploaded files
  filesUrl: "/img/",

  // - View shown at the object root url (ex: "/apps/todo/"): "list" or "overview"
  entityRoot: "list",

  // - Pagination
  pageSize: 50,

  // - List and Cards: most characters of a text (fields: "cardMaxLength")
  cardMaxLength: 200,

  // - Network view: max number of records (dots) shown for each object
  networkMaxRecords: 100,

  // - Upload file (CSV or JSON import): max number of records in a file
  importMaxRows: 10000,

  // - Language
  locale: "en",

  // - Data Caching
  useCache: true,
  cacheDuration: 180, // time in seconds

  // - Timestamp columns updated_at and created_at w/ date of record creation and last update
  withTimestamp: true,
  // - "WhoIs": show who created and last updated records (the server fills
  //   the columns created_by and updated_by w/ the logged-in user)
  withWhoIs: true,
  // - Visibility of records: private (owner), managed (owner, editors), or
  //   public (everyone can see). The server must have wVisibility on.
  //   Off by default: no visibility in filters, lists, cards, edit, browse...
  withVisibility: false,
  // - Track last viewed record names in localstorage
  withActivity: false,
  // max number of activity records tracked
  activityListSize: 50,
  // - Calendar view: hidden for now
  withCalendar: false,

  // - Comments on records (community feature)
  withComments: true,
};

export default config;
