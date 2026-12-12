# @metamorphe/core

The logic shared by the REST API (`packages/api`) and the MCP server: models,
SQL, rules (visibility, pii, soft delete) and data operations, without HTTP.

```ts
import config from "@metamorphe/core/config";
```

| Script | |
|---|---|
| `npm test -w @metamorphe/core` | tests (no database needed) |
| `npm run typecheck -w @metamorphe/core` | typecheck |

## Configuration

[src/config.ts](src/config.ts) has the defaults. It is one object for the
whole process: the API ([packages/api/config.ts](../api/config.ts)) and the
MCP server change its values (`configure()`), and every module sees them.

| Option | |
|---|---|
| `pageSize` / `maxPageSize` | rows per page, and the most a client can ask for (50 / 1000) |
| `lovSize` | most values in a list of values (100) |
| `csvSize` / `jsonSize` | most rows in a CSV or JSON export (1000) |
| `csvHeader` | CSV headers: field ids (`"id"`) or labels (`"label"`) |
| `logToConsole` / `logToFile` | logs of the SQL and errors |
| `templatesDir` | folder of the library of app templates (`packages/models/templates/library/`) |
| `auth` | `enabled`, `anonymousRole`, `sessionDays`, cookie options, `googleClientId` |

The database and the system columns come from
[packages/shared/db-config.ts](../shared/db-config.ts) (or `DATABASE_URL` and
`DB_SCHEMA`). Environment variables read by core: `GITHUB_TOKEN` (higher
GitHub rate limit for templates and GitHub files) and `ALLOW_PRIVATE_URLS`
(`true` to allow imports from links on the local network).
