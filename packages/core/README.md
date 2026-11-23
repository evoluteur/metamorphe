# @metamorphe/core

The logic shared by the REST API (`packages/api`) and the MCP server: models,
SQL, rules (visibility, pii, soft delete) and data operations, without HTTP.

In progress: the code is being moved here from `packages/api`.

```ts
import config from "@metamorphe/core/config";
```

| Script | |
|---|---|
| `npm test -w @metamorphe/core` | tests (no database needed) |
| `npm run typecheck -w @metamorphe/core` | typecheck |
