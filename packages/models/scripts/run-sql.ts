/*!
 *  Runs SQL scripts on the database of ../shared/db-config.ts (or env
 *  DATABASE_URL and DB_SCHEMA), in order, and stops at the first error.
 *
 *  npm run db:create     the scripts of "npm run codegen" (dist/sql/): the
 *                        latest file of each step (001_ to 005_)
 *  npm run db:migrate    the scripts of sql/ (006_ and after), to update an
 *                        existing database (they can be run again)
 *  npm run db:run -- a.sql b.sql   these files
 *
 *  "SET search_path TO ..." in a script is set to the schema of the config.
 *
 *  (c) 2026 Olivier Giulieri
 */

import fs from "fs";
import path from "path";
import pg from "pg";
import { config } from "../config.ts";

const args = process.argv.slice(2);
const migrations = args.includes("--migrations");
const files = args.filter((a) => !a.startsWith("--"));

const sqlFiles = (dir: string) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".sql"))
        .sort()
        .map((f) => path.join(dir, f))
    : [];

// - the latest file of each step (001_create_db_<date>.sql...)
const latestByStep = (list: string[]) => {
  const byStep = new Map<string, string>();
  list.forEach((f) => byStep.set(path.basename(f).slice(0, 3), f));
  return [...byStep.keys()].sort().map((k) => byStep.get(k) as string);
};

const toRun = files.length
  ? files
  : migrations
    ? sqlFiles("sql")
    : latestByStep(sqlFiles("dist/sql"));

if (!toRun.length) {
  console.error(
    migrations
      ? "No SQL files in sql/."
      : 'No SQL files in dist/sql/: run "npm run codegen" first.',
  );
  process.exit(1);
}

const schema = config.schema || "metamorphe";
const client = new pg.Client({ connectionString: config.connectionString });
const where = config.connectionString.replace(/\/\/[^@]*@/, "//"); // - no password

let current = "";
try {
  await client.connect();
  console.log(`Database: ${where} (schema "${schema}")`);
  for (const f of toRun) {
    const sql = fs
      .readFileSync(f, "utf8")
      .replace(
        /SET search_path TO [\w"]+;/g,
        `SET search_path TO "${schema}";`,
      );
    current = path.basename(f);
    process.stdout.write(`- ${current}... `);
    await client.query(sql);
    console.log("done");
    current = "";
  }
  console.log(`${toRun.length} SQL file(s) run.`);
} catch (err) {
  if (current) console.log("failed");
  else console.error(`Can't connect to ${where}.`);
  console.error((err as Error).message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
