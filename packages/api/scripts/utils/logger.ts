/* eslint-disable no-useless-escape */
/*!
 * evolutility-server-node :: utils/logger.ts
 *
 * https://github.com/evoluteur/evolutility-server-node
 * (c) 2026 Olivier Giulieri
 */

import coreLogger, { log } from "@metamorphe/core/logger";
import config from "../../config.ts";
import pkg from "../../package.json" with { type: "json" };

// #region  ---- helpers -------------------------------------------------------------------

function maskedConnection() {
  const conn = config.connectionString || "";
  const s = conn.split(":");
  if (s.length > 1) {
    s[2] = `(SECRET)${s[2].substring(s[2].indexOf("@"))}`;
    return s.join(":");
  }
  return "N/A";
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
      `evolutility-server-node started`,
    );
  },
};

// #endregion

export default evoLogger;
