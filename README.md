# monorepo-template

## Web

Run `pnpm --filter web dev` to start Vite. Use `pnpm --filter web build` to
build the app and `pnpm --filter web preview` to serve the build locally.

The app uses React Router in declarative mode. [`App.tsx`](apps/web/src/App.tsx)
mounts `BrowserRouter` and declares the routes. Use `Link` for client-side navigation.

When deploying `apps/web/dist`, configure the host to serve `index.html` for
unmatched paths so direct visits and reloads work on routes such as `/about`.

## Environment

Declare and validate server environment variables in [`apps/server/src/config/env.ts`](apps/server/src/config/env.ts).
The server calls `loadEnv()` once at startup. Use its typed values throughout the app.

Copy `apps/server/.env.example` to `apps/server/.env` before starting the server.
Both `pnpm dev` and `pnpm start` require this file. Shell variables take precedence.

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
| `pnpm test:integration` | Server routes in memory                               |
| `pnpm test:e2e`         | Server over real HTTP on a temporary loopback port    |
| `pnpm test:all`         | All suites, including E2E                             |
| `pnpm test:watch`       | Default suites in watch mode                          |
| `pnpm test:coverage`    | Default suites with V8 coverage per app               |

`pnpm check` runs lint, formatting checks, type checking and the default suites.
The E2E suite runs the same server layer as production with Effect's test listener.
It needs no running server and does not execute the production entry point or read `HOST` or `PORT`.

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
