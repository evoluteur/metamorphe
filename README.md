# Metamorphe

Model-driven apps: **models** generate the REST API, the MCP server, the UI
and a chat with Claude. The next generation of
[Evolutility](https://github.com/evoluteur).

See [ARCHITECTURE.md](ARCHITECTURE.md) and [METAMODEL.md](METAMODEL.md).

## Packages

| Package | What | From |
|---|---|---|
| `packages/models` | model definitions + SQL codegen | [evolutility-models](https://github.com/evoluteur/evolutility-models) |
| `packages/api` | REST API (Express + PostgreSQL) | [evolutility-server-node](https://github.com/evoluteur/evolutility-server-node) |
| `packages/ui` | React UI | [evolutility-ui-react](https://github.com/evoluteur/evolutility-ui-react) |
| `packages/core` | shared logic *(planned)* | |
| `packages/mcp` | MCP server *(planned)* | |

## Commands (from the root)

```bash
npm install          # all packages (see note below if it crashes)
npm run codegen      # generate the DB SQL (packages/models)
npm run start:api    # http://localhost:2000/api/v1/
npm run start:ui     # http://localhost:5173
npm run typecheck    # all packages
npm test             # api + ui tests
npm run lint         # ui
```

If `npm install` crashes with `Cannot read properties of null (reading
'edgesOut')`, run `npm install --legacy-peer-deps` and then `npm install`.
