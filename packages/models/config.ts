import { dbConfig, type DbConfig } from "../shared/db-config.ts";

export interface Config extends DbConfig {
  logToConsole: boolean;
  logToFile: boolean;
  customFields: boolean;
}

export const config: Config = {
  // - Database and optional fields (shared w/ the API, see ../shared/db-config.ts)
  ...dbConfig,

  // - Logs (to file and console)
  logToConsole: true,
  logToFile: false,

  // - Custom Fields in a JSON column
  customFields: true,
};
