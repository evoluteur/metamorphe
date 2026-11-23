# CLAUDE.md — metamorphe (monorepo)

npm workspaces: `packages/models`, `packages/core`, `packages/api`, `packages/mcp`, `packages/ui`.
Each package has its own CLAUDE.md with its rules — read it before working there.
Architecture: `ARCHITECTURE.md`.

Before calling a change done (from the root): `npm run typecheck`, `npm test`,
`npm run lint`.

Response shapes are a contract between `packages/api` and `packages/ui`
(`ui/src/dao/mapping.ts`): change both together.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), with the package
as scope when the change is in one package:

```
feat(api): add visibility column
fix(ui): show lov labels after save
docs: add METAMODEL.md
chore(models): generate SQL in dist/sql
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `build`, `ci`.
Scopes: `models`, `api`, `ui`, `core`, `mcp`. Commit as Olivier Giulieri, with no
Claude attribution lines.
