/*!
 * @metamorphe/api :: utils/logger.ts
 *
 * https://github.com/evoluteur/metamorphe
 * (c) 2026 Olivier Giulieri
 */

import coreLogger, { log } from "@metamorphe/core/logger";
import config from "../../config.ts";
import pkg from "../../package.json" with { type: "json" };

// #region  ---- helpers -------------------------------------------------------------------

// - database url w/o its password (any form: w/ or w/o user, password, port)
function maskedConnection() {
  try {
    const u = new URL(config.connectionString || "");
    if (u.password) u.password = "(SECRET)";
    return u.toString();
  } catch {
    return "N/A";
  }
}

const pubConnection = maskedConnection();

// https://patorjk.com/software/taag/#p=display&f=Future+Thin&t=%40metamorphe+%2F+api&x=none&v=4&h=4&w=80&we=false

const asciiArt = `┌─┐┌┬┐┌─╴╶┬╴┌─┐┌┬┐┌─┐┌─┐┌─┐╷ ╷┌─╴    ╷   ┌─┐┌─┐╷
│├┘│││├╴  │ ├─┤││││ │├┬┘├─┘├─┤├╴    ┌┘   ├─┤├─┘│
└─╴╵ ╵└─╴ ╵ ╵ ╵╵ ╵└─┘╵└╴╵  ╵ ╵└─╴   ╵    ╵ ╵╵  ╵
    v${pkg.version}
`;

// #endregion
// #region  ---- public API -------------------------------------------------------------------

// - the logs of core, and the start-up message of the API
const evoLogger = {
  ...coreLogger,
  startupMessage() {
    console.log(asciiArt);
    const rootPath = `http://localhost:${config.apiPort || 2000}`;
    const restPath = `${rootPath}${config.apiPath}`;
    const swaggerUI = `${rootPath}/api-docs.html`;
    log.info(
      { restPath, swaggerUI, db: pubConnection, dbSchema: config.schema },
      `metamorphe started`,
    );
  },
};

// #endregion

export default evoLogger;
