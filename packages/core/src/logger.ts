/*!
 * @metamorphe/core :: logger.ts
 * Logs (pino): to the console and/or a file (config logToConsole, logToFile).
 * Created at the first log, so that the settings of the API (or the MCP
 * server) apply
 */

import pino from "pino";
import config from "./config.ts";

// #region ---- pino setup ----------------------------------------------------------------

function makeLog() {
  const { logToFile: fileLog, logToConsole: consoleLog } = config;
  const targets: pino.TransportTargetOptions[] = [];

  if (consoleLog) {
    targets.push({
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:HH:MM:ss",
        ignore: "pid,hostname",
      },
    });
  }

  if (fileLog) {
    targets.push({
      target: "pino/file",
      options: {
        destination: `evol-${new Date().toISOString().substring(0, 10)}.log`,
        append: true,
      },
    });
  }

  return targets.length
    ? pino({ level: "debug" }, pino.transport({ targets }))
    : pino({ level: "silent" });
}

let pinoLog: pino.Logger | null = null;
export const log = new Proxy({} as pino.Logger, {
  get: (_t, prop) => {
    pinoLog ??= makeLog();
    const v = (pinoLog as unknown as Record<string | symbol, unknown>)[prop];
    return typeof v === "function" ? v.bind(pinoLog) : v;
  },
});

// #endregion
// #region  ---- secrets ----------------------------------------------------------------------

// - keys whose values are never logged (passwords, tokens, keys...)
const secretKey =
  /pass(word|wd)?|secret|token|api[-_]?key|authorization|cookie|hash|credential/i;

/** Copy of a value w/ the secrets hidden ("(SECRET)"), at any depth */
export const hideSecrets = (v: unknown, depth = 0): unknown => {
  if (depth > 10 || v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map((x) => hideSecrets(x, depth + 1));
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>).map(([k, x]) => [
      k,
      secretKey.test(k) && x !== null && x !== undefined && x !== ""
        ? "(SECRET)"
        : hideSecrets(x, depth + 1),
    ]),
  );
};

// #endregion
// #region  ---- public API -------------------------------------------------------------------

const evoLogger = {
  logReq(
    title: string,
    req: { params?: object; query?: object; body?: object },
    reqType = "REST",
  ) {
    const data: Record<string, unknown> = {};
    // - never the secrets (passwords...)
    if (req.params && Object.keys(req.params).length)
      data.params = hideSecrets(req.params);
    if (req.query && Object.keys(req.query).length)
      data.query = hideSecrets(req.query);
    if (req.body && Object.keys(req.body).length)
      data.body = hideSecrets(req.body);
    log.info(data, `${reqType} > ${title}`);
  },

  logHeader(category: string, subcategory: string, detail: string) {
    log.info(`${category} > ${subcategory} > ${detail}`);
  },

  logObject(title: string, obj: unknown) {
    log.info({ [title]: hideSecrets(obj) });
  },

  logSQL(sql: string, values?: unknown) {
    const data: Record<string, unknown> = { sql };
    if (values) data.values = values;
    log.debug(data, "SQL");
  },

  logCount(nbRecords: number, prep?: boolean) {
    log.info(`Sending ${nbRecords}${prep ? " prepared" : ""} records.`);
  },

  logSuccess(msg: string) {
    log.info(msg);
  },

  logError(err: unknown) {
    if (err instanceof Error) {
      log.error({ err }, err.message);
    } else {
      log.error(String(err));
    }
  },

  errorMsg(err: unknown, method: string) {
    this.logError(err);
    return {
      error: err instanceof Error ? err.message : String(err),
      method,
    };
  },

  logToFile(mType: string, msg: string) {
    (log as unknown as Record<string, (msg: string) => void>)[mType]?.(msg);
  },
};

// #endregion

export default evoLogger;
