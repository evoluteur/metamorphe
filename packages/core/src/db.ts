/*!
 * @metamorphe/core :: db.ts
 * Connection to the database (pg-promise), and queries
 */

import pgPromise from "pg-promise";
import config from "./config.ts";
import logger from "./logger.ts";

const pgp = pgPromise();

// - no connection is made until the first query, so the tests that only
// - build SQL need no DATABASE_URL (the API and the MCP server check it when
// - they start: checkEnv)
export const db = {
  conn: pgp({ connectionString: config.connectionString }),
};

// - close all the connections to the database (on shutdown)
export const closeDb = () => pgp.end();

export function promiseQuery(
  sql: string,
  values: unknown[] | null,
  singleRecord: boolean,
) {
  logger.logSQL(sql);
  return new Promise((resolve, reject) =>
    db.conn[singleRecord ? "one" : "many"](sql, values)
      .then((data) => {
        resolve(data);
      })
      .catch((err: Error) => {
        if (err.message === "No data returned from the query.") {
          resolve(singleRecord ? null : []);
        } else {
          reject(err);
        }
      }),
  );
}

export default { db, closeDb, promiseQuery };
