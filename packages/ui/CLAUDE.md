# CLAUDE.md — metamorphe/ui

Model-driven CRUD UI: React 19 + TypeScript + Vite. Every view (List, Cards,
Browse, Edit, Charts, Stats) is generated at runtime from a **model** — no
per-entity components. It is the client of the REST API served by
[evolutility-server-node](https://github.com/evoluteur/evolutility-server-node)
(sibling package: `packages/api`).

## Commands

| Task | Command |
|---|---|
| Dev server | `npm start` (Vite, default port 5173) |
| Typecheck | `npm run typecheck` (`tsc -b --noEmit`) |
| Lint | `npm run lint` — **note: the script ends with `exit 0`, so it never fails.** Use `npx eslint src` to see the real exit code |
| Format | `npx prettier --write "src/**/*.{ts,tsx,scss}"` |
| Tests (watch) | `npm test` · single run: `npx vitest run` |
| Build | `npm run build` (typecheck + Vite build) |

Before calling any change done: `npx tsc -b --noEmit`, `npx eslint src`,
`npx vitest run`. Two lint errors are **pre-existing** and not yours to fix
unless asked: "Cannot create components during render" in
`components/views/comfort/Overview/Overview.tsx`, and "Calling setState
synchronously within an effect" in `components/views/many/Many.tsx`.

## Imports use path aliases, not relative paths

Defined in **both** `vite.config.ts` and `tsconfig.json` — add new ones to both:
`config`, `dao/*`, `utils/*`, `components/*`, `pages/*`, `routes/*`, `i18n/*`,
`types/*`, plus `react-crud-icons` → `components/ui/Icon/Icon.tsx`.

```ts
import config from "config";
import { useMany } from "dao/queries";
```

## Architecture

### Models drive everything (from the server)

Models are stored in the server's database. `index.tsx` gets them
(`dao.getModelDefs` → `mapping.restToModel`) before rendering, and
`utils/moMa.ts` holds them (`setModels`, `setModel` after an edit in
`pages/Designer`, `useModelsVersion` to re-render). Tests use the fixture
`src/fixtures/todo.ts` (loaded in `setupTests.ts`). `utils/moMaPrep.ts` prepares each one:
computes `fieldsH` (field map), `_lovNoList` (lov fields with no inline list),
the layout (panels w/ their field ids and `widths`; default: one panel w/ all fields), `title`, `titleField`. `getModel(entity)` is the single accessor.

Model prep **mutates** the model objects, and `_lovNoList` is *deleted* once the
lists of values have been fetched and attached to `field.list` (see `One.tsx`).
Keep that in mind before relying on `_lovNoList` being present.

### Data layer (`src/dao/`) — four layers, in order

1. **`api.ts`** — fetch wrapper: base URL from `config.apiPath`, query-string
   building, `ApiError` (message from the API's `{error}` body, plus `status`
   and `invalids`), `AbortSignal` pass-through.
2. **`mapping.ts`** — the REST ⇄ view translation. The API returns lov fields
   flat (`category`, `category_txt`, `category_icon`); the views want a single
   `{ id, name, icon }` object. Also converts records back into payloads
   (lov → id, dates → ISO, json parsing) and reshapes `/chart` and `/stats`.
   **All shape knowledge lives here** — do not scatter it into components.
3. **`dao.ts`** — one function per endpoint. Returns view-ready data or
   **throws** `ApiError`. Never returns errors as data.
4. **`queries.ts`** — TanStack Query hooks + the query-key factory. Components
   use only this layer: `useMany`, `useOne`, `useCollec`, `useLOVs`,
   `useObjectSearch`, `useChart`, `useStats`, `useSaveOne`, `useDeleteOne`.

`queryClient.ts` maps `config.useCache` / `config.cacheDuration` onto
`staleTime` / `gcTime`. `App.tsx` holds the `QueryClientProvider`.

Query keys all start with `["evol", entity]`, so one
`invalidateQueries({ queryKey: queryKeys.entity(entity) })` refreshes every view
of a model. Mutations already do this.

**Components must not call `fetch` or `dao.ts` directly** — add a hook to
`queries.ts` instead.

## API contract gotchas

- **Record ids are numbers or text** (`RecordId` in `types/api.ts`): the
  Designer models `object` and `field` use text ids (`todo`, `todo.title`).
  Parse ids from the url w/ `toRecordId` (`utils/format.tsx`), not `parseInt`.

- **`updateOne` uses PATCH.** The API accepts PUT at the same endpoint, but the
  server must list PATCH in `Access-Control-Allow-Methods` (in the server's
  `app.ts`) or browsers block it cross-origin — the failure looks like a generic
  "failed to fetch" with GET/POST/DELETE still working.
- **Don't trust the save response for lov labels.** INSERT/UPDATE `RETURNING`
  omits the `_txt` columns, so lov names come back blank. `useSaveOne`
  invalidates and lets `useOne` refetch instead.
- Lists answer `{ rows, total, totalAll }`. `total` (`fullCount` in
  `ManyResult`) is the number of records matching the filters and search
  (before pagination): it drives the pagination. `totalAll` (only w/ filters
  or search) is the number of all the records: "12 of 340", and an empty
  filtered list w/ no records at all shows "No … yet".
- `getOne` returns sub-collections nested under `collections`; `dao.getOne`
  flattens them to `record[collecId]`, which is what the views read.
- The lookup endpoint for an object typeahead is `/{entity}/lov/{entity}`.

## Conventions

- **React 19 + the new hooks lint rules: no `setState` inside an effect.**
  Derive state during render instead. The pattern used here keeps edited state
  next to the data it came from and resets implicitly:
  ```ts
  const [edited, setEdited] = useState<{ source: T; data: T } | null>(null);
  const value = edited?.source === data ? edited.data : data;
  ```
  See `views/one/One.tsx` (edited record) and `analytics/Charts/Chart.tsx`
  (client-side sort).
- Files: PascalCase component in a folder of the same name, with its `.scss`
  and `.test.tsx` beside it.
- All user-facing strings go through `i18n/en.ts` (`i18n_actions`, `i18n_msg`,
  `i18n_errors`, …). No hard-coded copy in components.
- Types live in `src/types/` — `model.ts` (metamodel) and `api.ts` (API/DAO).
- Config is `src/config.ts` (`apiPath`, `pageSize`, `useCache`, …).
- Prettier is enforced through ESLint; run it before finishing.

## Tests

Vitest + Testing Library, jsdom, globals enabled (`vite.config.ts` `test:`
block, setup in `src/setupTests.ts`). DAO tests stub `fetch` with
`vi.stubGlobal` — see `src/dao/dao.test.ts` for the pattern.

jsdom does not implement `HTMLDialogElement.showModal()` / `close()`, so
`src/setupTests.ts` shims them. Anything testing `components/ui/Modal`
(native `<dialog>`) depends on that shim.

`@testing-library/dom` is a **peer** of `@testing-library/react` v16 and is not a
declared devDependency. If it disappears, `screen` stops being exported and
typecheck fails across every test file — reinstall with a plain `npm install`.

## Dependency notes

npm 10.9.8 crashes on `npm update` with `Cannot read properties of null (reading
'edgesOut')` while resolving the vitest→jsdom→canvas peer chain. Workaround:
`npm update --legacy-peer-deps`, then a plain `npm install` to restore peers
(the legacy flag silently drops them).

These majors are deliberately held back and need release-note review before
bumping: typescript 7, vitest 5, eslint 10, react-dropzone 20 (touches
`Field/edit/FieldUpload.tsx`), jsdom 30, @testing-library/jest-dom 7,
@types/node 26, web-vitals 6.
