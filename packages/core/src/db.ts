/*!
 * @metamorphe/core :: db.ts
 * Connection to the database (pg-promise), and queries
 */

import pgPromise from "pg-promise";
import config from "./config.ts";
import logger from "./logger.ts";
import { checkEnv } from "./env.ts";

// - stop now w/ a clear message if a setting is missing or wrong
checkEnv();

const pgp = pgPromise();

export const db = { conn: pgp(config.connectionString) };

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
