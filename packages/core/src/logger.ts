/*!
 * metamorphe core :: logger.ts
 * Logs (pino): to the console and/or a file (config logToConsole, logToFile).
 * Created at the first log, so that the settings of the API (or the MCP
 * server) apply.
 *
 * (c) 2026 Olivier Giulieri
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
// #region  ---- public API -------------------------------------------------------------------

const evoLogger = {
  logReq(
    title: string,
    req: { params?: object; query?: object; body?: object },
    reqType = "REST",
  ) {
    const data: Record<string, unknown> = {};
    if (req.params && Object.keys(req.params).length) data.params = req.params;
    if (req.query && Object.keys(req.query).length) data.query = req.query;
    if (req.body && Object.keys(req.body).length) data.body = req.body;
    log.info(data, `${reqType} > ${title}`);
  },

  logHeader(category: string, subcategory: string, detail: string) {
    log.info(`${category} > ${subcategory} > ${detail}`);
  },

  logObject(title: string, obj: unknown) {
    log.info({ [title]: obj });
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
