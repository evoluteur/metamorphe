# @metamorphe/mcp

Part of [Metamorphe](../../README.md). Set up the database and your user first (see the [main README](../../README.md#setup)).

MCP server (stdio) for Claude desktop, Claude Code and other MCP clients:
ask about your data, change it, and create apps from a chat. It calls
`packages/core` directly (same rules as the REST API: roles, visibility,
personal information, soft delete).

## Start

```bash
DATABASE_URL=postgres://evol:password@localhost:5434/metamorphe METAMORPHE_USER=you@example.com npm start -w @metamorphe/mcp
```

The tools act as that user: its role (viewer, editor, designer, admin) and what it
can see. The database is the one of `DATABASE_URL` (required) and `DB_SCHEMA`
(default "morphe"). They must be in the environment of the server: it does
not read the file `.env`. Logs go to a file with `METAMORPHE_LOG=1`
(never to stdout, which carries the MCP messages).

Claude desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "metamorphe": {
      "command": "node",
      "args": ["/path/to/metamorphe/packages/mcp/src/server.ts"],
      "env": {
        "METAMORPHE_USER": "you@example.com",
        "DATABASE_URL": "postgres://evol:password@localhost:5434/metamorphe"
      }
    }
  }
}
```

Claude Code:

```bash
claude mcp add metamorphe -e METAMORPHE_USER=you@example.com -e DATABASE_URL=postgres://evol:password@localhost:5434/metamorphe -- node /path/to/metamorphe/packages/mcp/src/server.ts
```

Needs Node.js 22.18+ (TypeScript run directly).

### Configuration

| Variable | |
|---|---|
| `DATABASE_URL` | database connection (required) |
| `DB_SCHEMA` | schema of the tables (default "morphe") |
| `METAMORPHE_USER` | email of the user the tools act as (required when logins are on) |
| `METAMORPHE_LOG` | `1`: logs to a file (never to stdout) |

The other settings (page sizes, export sizes, logins) are the ones of
[packages/core](../core/README.md#configuration).

## Tools

| Tool | What | Role |
|---|---|---|
| `models_list` | the objects (apps) w/ data | viewer |
| `model_describe` | fields (types, lists of values) and collections of an object | viewer |
| `records_list` | records w/ filters, search, tag, sort, pages (+ total) | viewer |
| `record_get` | one record w/ its collections | viewer |
| `field_values` | values of a list field (ids for filters and values) | viewer |
| `chart` | number of records by value of a field | viewer |
| `stats` | min, max, average... per field | viewer |
| `record_create` / `record_update` / `record_delete` | write records | editor |
| `comments_list` / `comment_add` | comments of a record | viewer |
| `tags_list` / `tag_set` | tags of a record or an object | viewer / editor |
| `favorite_set` | favorites of the user | viewer |
| `model_get` / `model_save` | the whole model (JSON); create or change an app | viewer / designer |
| `model_visibility` | who can see an app (its owner or an admin) | designer |

**Writes are proposed first:** without `confirm: true`, a write tool only
checks the change and describes it (the values, the current and new values,
the records to delete, the changes to the database for a model). Claude
shows it, and calls the tool again with `confirm: true` once you agree.

## Scripts

| Script | |
|---|---|
| `npm start -w @metamorphe/mcp` | start (stdio) |
| `npm test -w @metamorphe/mcp` | tests (no database needed) |
| `npm run typecheck -w @metamorphe/mcp` | typecheck |
