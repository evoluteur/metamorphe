# CLAUDE.md — metamorphe (monorepo)

npm workspaces: `packages/models`, `packages/api`, `packages/ui`.
Each package has its own CLAUDE.md with its rules — read it before working there.
Architecture: `ARCHITECTURE.md`.

Before calling a change done (from the root): `npm run typecheck`, `npm test`,
`npm run lint`.

Response shapes are a contract between `packages/api` and `packages/ui`
(`ui/src/dao/mapping.ts`): change both together.
