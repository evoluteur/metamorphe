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

## Screenshots

From the Evolutility projects this is based on.

### UI ([evolutility-ui-react](https://github.com/evoluteur/evolutility-ui-react))

**Browse** — one record, read only

![Browse](packages/ui/public/pix/screenshots/one-browse.png)

**Edit** — one record, generated form

![Edit](packages/ui/public/pix/screenshots/one-edit.png)

**List** — many records

![List](packages/ui/public/pix/screenshots/many-list.png)

**Cards** — many records

![Cards](packages/ui/public/pix/screenshots/many-cards.png)

**Charts**

![Charts](packages/ui/public/pix/screenshots/analytics-charts.png)

**Stats**

![Stats](packages/ui/public/pix/screenshots/analytics-stats.png)

**Overview**

![Overview](packages/ui/public/pix/screenshots/comfort-overview.png)

**Activity**

![Activity](packages/ui/public/pix/screenshots/comfort-activity.png)

### API ([evolutility-server-node](https://github.com/evoluteur/evolutility-server-node))

**Server start**

![API start](packages/api/screenshot.png)

**API docs** (OpenAPI / Swagger, generated from the models)

![API docs](packages/api/screenshot-swagger.png)

![API docs - try it](packages/api/screenshot-swagger-try.png)

### Models ([evolutility-models](https://github.com/evoluteur/evolutility-models))

No screenshots: models are code (see [METAMODEL.md](METAMODEL.md)).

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
