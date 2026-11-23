# CLAUDE.md — metamorphe/core

The logic shared by the REST API (`packages/api`) and the MCP server
(`packages/mcp`, planned): models, SQL, rules (visibility, pii, soft delete)
and data operations. **No Express here**: no `req` / `res`. Functions take
what they need (a `viewer` = `{ id, role }`, a body, a query) and return data
or throw.

Being moved from `packages/api` step by step (plan: whiteboard
https://claude.ai/artifact/MnQq5CKpXAwVcyYCSTfdvH). The API's answers must
not change: the UI depends on them (`ui/src/dao/mapping.ts`).

## Commands

| Task | Command |
|---|---|
| Tests | `npm test` (`node --test "test/**/*.test.ts"`, no database needed) |
| Typecheck | `npm run typecheck` |

## Runtime shape

Same as `packages/api`: ESM, TypeScript run by Node (type stripping, no
build), imports w/ the `.ts` extension. Other packages import it by path:
`import config from "@metamorphe/core/config"` (`exports`: `./*` →
`./src/*.ts`).

## Config

`src/config.ts` is **one object for the process**: the API adds its settings
to it (`packages/api/config.ts`, `Object.assign`), so core reads the values
set there. Never copy it.
