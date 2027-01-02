# monorepo-template

## Server and PostgreSQL

Install dependencies with `pnpm install` and start Docker with Compose v2 or later.
For a new checkout, run these commands from the repository root.

```sh
cp apps/server/.env.example apps/server/.env
pnpm --filter server db:up
pnpm --filter server db:migrate
pnpm dev
```

`pnpm dev` starts PostgreSQL 18 if needed, waits for its health check, then runs
the server in watch mode. The server runs `SELECT 1` through Drizzle before
listening. `GET /health` stays a liveness check and returns `{"status":"ok"}`.
`pnpm start` expects a reachable database and leaves Docker management to you.

The server package owns the [Compose file](apps/server/compose.yaml) and database
commands. Run the following commands in `apps/server`, or use
`pnpm --filter server <command>` from the repository root.

| Command            | Behavior                                                    |
| ------------------ | ----------------------------------------------------------- |
| `pnpm db:up`       | Start PostgreSQL on `127.0.0.1:5432` and wait for readiness |
| `pnpm db:down`     | Stop Compose and keep the named data volume                 |
| `pnpm db:generate` | Generate SQL and a schema snapshot from the server schema   |
| `pnpm db:migrate`  | Apply pending migrations to `DATABASE_URL`                  |
| `pnpm db:studio`   | Open Drizzle Studio for `DATABASE_URL`                      |

### Changing the schema

Export tables from TypeScript files directly under
[`apps/server/src/db/schemas/`](apps/server/src/db/schemas/). Run
`pnpm --filter server db:generate`, review the SQL and commit the generated
directory under `apps/server/src/db/migrations/` with your schema changes.
Apply pending migrations with `pnpm --filter server db:migrate` after generating
or pulling changes. Server startup never applies migrations. The template
starts with no application tables.

The server uses Drizzle's native Effect PostgreSQL driver and an Effect-scoped
connection pool. ORM and Kit are pinned to the same 1.0 release candidate for
Effect 4 support. Upgrade them together and verify migrations and queries.

## Web

Run `pnpm --filter web dev` to start Vite. Use `pnpm --filter web build` to
build the app and `pnpm --filter web preview` to serve the build locally.

The app uses React Router in declarative mode. [`App.tsx`](apps/web/src/App.tsx)
mounts `BrowserRouter` and declares the routes. Use `Link` for client-side navigation.

When deploying `apps/web/dist`, configure the host to serve `index.html` for
unmatched paths so direct visits and reloads work on routes such as `/about`.

## Environment

Declare environment variables and defaults in [`env.ts`](apps/server/src/config/env.ts).
The module loads and validates settings on first import. Use its default export,
`env`, to access the typed settings.

Copy `apps/server/.env.example` to `apps/server/.env` before starting the server.
Both `pnpm dev` and `pnpm start` require this file. Shell variables take precedence.

`DATABASE_URL` is required. Use a `postgresql://` or `postgres://` URL with a
host and database name. The example matches the local-only credentials in
[compose.yaml](apps/server/compose.yaml). For existing checkouts, add the new entry to your
local `.env`. If you change the published port in Compose, update the URL too.

`HOST` sets the listening hostname or IP address. It defaults to `0.0.0.0` (all IPv4
interfaces). Use `127.0.0.1` for local-only access.

`PORT` accepts decimal integers from `0` to `65535`. It defaults to `3000` when
unset. Set `PORT=0` to let the operating system choose a free port. Empty or
invalid values stop the server before it starts listening.

## Testing

Each app owns its Vitest configuration. Run these commands from the repository root, or use a package filter such as `pnpm --filter server test:integration`.

| Command                 | Tests                                                 |
| ----------------------- | ----------------------------------------------------- |
| `pnpm test`             | Unit, contract and integration                        |
| `pnpm test:unit`        | API, server and web unit tests                        |
| `pnpm test:contract`    | Public API contract in the generated OpenAPI document |
| `pnpm test:integration` | In-memory HTTP routes and real PostgreSQL             |
| `pnpm test:e2e`         | Real HTTP on a temporary port and real PostgreSQL     |
| `pnpm test:all`         | All suites, including E2E                             |
| `pnpm test:watch`       | Default suites in watch mode                          |
| `pnpm test:coverage`    | Default suites with V8 coverage per app               |

`pnpm check` runs lint, formatting checks, type checking and the default suites.
**Docker is required** for integration and E2E tests, including `pnpm test`,
`pnpm check`, watch, coverage, and the pre-push hook. Unit and contract tests
can run without Docker. Tests need no running development services or `.env`.

Integration and E2E each start a disposable PostgreSQL 18 container on a random
port. Testcontainers may pull images on the first run. Each suite migrates a
template once, then clones it on demand for each Vitest worker slot. The E2E
suite uses the production server layer with Effect's test listener.

Files run in parallel across slots. Tests within a slot run sequentially.
Before each test, application tables are truncated and identities restarted.
Drizzle's migration history is preserved. Create test data in `beforeEach` or
in the test itself. Watch mode reuses the container and rebuilds the template
and clones on the next run after migration SQL changes.

Vitest selects tests by filename anywhere in the owning app, including beside
the source code or under `test/`. Use one of these suffixes.

| Category    | Example                                    | Apps             |
| ----------- | ------------------------------------------ | ---------------- |
| Unit        | `health.unit.test.ts`, `App.unit.test.tsx` | API, server, web |
| Contract    | `openapi.contract.test.ts`                 | API              |
| Integration | `health.int.test.ts`                       | Server           |
| E2E         | `health.e2e.test.ts`                       | Server           |

Files named only `*.test.ts` or `*.test.tsx` without a category are skipped. When adding a new
category to an app, register it in that app's `vitest.config.ts` and package scripts.

Use `it` for plain assertions, `it.effect` for scoped Effect tests with test services,
and `it.live` for Effect tests that need the live clock. Both Effect helpers come
from `@effect/vitest`.
