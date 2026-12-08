/*
  Database settings shared by the packages that touch the database:
  - models: generates the tables (SQL) from these settings,
  - api: queries the tables.
  Both must agree (e.g. the API selects "created_by" only if the tables have
  it), so they are set once, here. Not for the UI (it runs in the browser).

  The database and the schema can be set w/ the environment variables
  DATABASE_URL and DB_SCHEMA (no need to edit this file).
*/

export interface DbConfig {
  // - Database connection
  connectionString: string;
  // - Schema (namespace) of the tables
  schema: string;

  // - Optional fields (the tables need the columns: run codegen again after
  // - changing them)
  // - Timestamp columns "created_at" and "updated_at" w/ date of record creation and last update
  wTimestamp: boolean;
  // - "WhoIs" columns "created_by" and "updated_by" w/ the id of the user who
  // - created and last updated the record (logged-in user)
  wWhoIs: boolean;
  // - "visibility" column: private (owner), managed (owner, editors), or
  // - public (everyone can see). Needs wWhoIs (the owner is "created_by").
  // - Demo data is public.
  wVisibility: boolean;
  // - Columns containing created and last updated dates
  createdDateColumn: string;
  updatedDateColumn: string;
}

export const dbConfig: DbConfig = {
  // - required: checked w/ the other settings in core (env.ts)
  connectionString: process.env.DATABASE_URL || "",
  schema: process.env.DB_SCHEMA || "morphe",

  wWhoIs: true,
  wTimestamp: true,
  wVisibility: true,
  createdDateColumn: "created_at",
  updatedDateColumn: "updated_at",
};
