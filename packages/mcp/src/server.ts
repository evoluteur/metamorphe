#!/usr/bin/env node
/*!
 * @metamorphe/mcp :: server.ts
 * MCP server (stdio) for Claude desktop, Claude Code and other MCP clients:
 * the objects, their records and the models, through core.
 *
 *   METAMORPHE_USER=you@example.com node packages/mcp/src/server.ts
 *
 * The tools act as that user (its role and what it can see). The database
 * settings are the shared ones (packages/shared/db-config.ts, or
 * DATABASE_URL and DB_SCHEMA).
 *
 * (c) 2026 Olivier Giulieri
 */

import { realpathSync } from "fs";
import { pathToFileURL } from "url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import config, { configure } from "@metamorphe/core/config";
import { initModels } from "@metamorphe/core/model-store";
import { findUserByEmail } from "@metamorphe/core/users";
import { closeDb } from "@metamorphe/core/db";
import { isCoreError } from "@metamorphe/core/errors";
import { checkEnv } from "@metamorphe/core/env";
import pkg from "../package.json" with { type: "json" };
import { tools, type Ctx } from "@metamorphe/core/tools";

// - stdout is for the MCP messages: no logs there (logs to a file w/
// - METAMORPHE_LOG=1)
configure({
  logToConsole: false,
  logToFile: process.env.METAMORPHE_LOG === "1",
});

const fail = (msg: string) => {
  console.error(`metamorphe-mcp: ${msg}`);
  process.exit(1);
};

// - who the tools act as
async function contextOf(): Promise<Ctx> {
  if (config.auth?.enabled === false) {
    return { user: null, role: "admin" };
  }
  const email = process.env.METAMORPHE_USER;
  if (!email) {
    fail(
      "set METAMORPHE_USER to the email of a user (npm run user:add -- you@example.com admin).",
    );
  }
  const user = await findUserByEmail(email!);
  if (!user) {
    fail(`no active user "${email}".`);
  }
  return { user: { id: user!.id }, role: user!.role };
}

// - JSON answer of a tool (or its error)
const answer = (data: unknown, isError = false) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

// - the MCP server w/ its tools, acting as ctx
export function buildServer(ctx: Ctx) {
  const server = new McpServer(
    { name: "metamorphe", version: pkg.version },
    {
      instructions:
        "Metamorphe is a personal information manager: objects (to-dos, contacts, restaurants...) and their records. Start w/ models_list and model_describe. Write tools only propose a change: show it to the user and call again w/ confirm: true once they agree.",
    },
  );
  for (const t of tools) {
    server.registerTool(
      t.name,
      {
        title: t.title,
        description: t.description,
        inputSchema: t.input,
        annotations: { readOnlyHint: !t.write },
      },
      async (args: Record<string, unknown>) => {
        try {
          return answer(await t.run(ctx, args));
        } catch (err) {
          return answer(
            isCoreError(err)
              ? {
                  error: err.message,
                  ...(err.invalids ? { invalids: err.invalids } : {}),
                }
              : { error: "Database error: " + (err as Error)?.message },
            true,
          );
        }
      },
    );
  }
  return server;
}

export async function main() {
  // - stop now w/ a clear message if a setting is missing or wrong
  checkEnv();
  const nb = await initModels();
  const ctx = await contextOf();
  const server = buildServer(ctx);
  await server.connect(new StdioServerTransport());
  console.error(
    `metamorphe-mcp: ${nb} models, ${tools.length} tools, role ${ctx.role}.`,
  );

  const stop = async () => {
    await server.close();
    await closeDb();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

// - started from the command line (not imported, ex: by the tests)
if (
  import.meta.url === pathToFileURL(realpathSync(process.argv[1] || "")).href
) {
  main().catch((err) => fail((err as Error)?.message || String(err)));
}
