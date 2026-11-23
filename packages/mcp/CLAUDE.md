# CLAUDE.md — metamorphe/mcp

MCP server (stdio) on `packages/core`: no SQL here, no HTTP. Same runtime as
core and api (TypeScript run by Node, `.ts` imports).

- The tools are in core (`core/src/tools.ts`, shared w/ the chat of the
  API): zod input, `run(ctx, args)`. `ctx` = the user (`{ user, role }`).
  Check the role w/ `need(ctx, role)` (core applies visibility, not roles).
- `src/server.ts` — `buildServer(ctx)` registers the tools; `main()` loads
  the models, finds the user (`METAMORPHE_USER`), connects stdio.
- **stdout carries the MCP messages**: never log there (`configure({
  logToConsole: false })` is done first; use `console.error` for messages).
- Write tools (`write: true`) take `confirm`: w/o it they check and describe
  the change, and change nothing (`proposal()`).
- Tests (`test/`): the tools w/ a fake `db.conn`, and the server w/ an MCP
  client in memory. `npm test`, `npm run typecheck`.
