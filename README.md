# monorepo-template

## Testing

Each app owns its Vitest configuration. Run these commands from the repository root, or use a package filter such as `pnpm --filter server test:integration`.

| Command                 | Tests                                                 |
| ----------------------- | ----------------------------------------------------- |
| `pnpm test`             | Unit, contract and integration                        |
| `pnpm test:unit`        | API schema validation                                 |
| `pnpm test:contract`    | Public API contract in the generated OpenAPI document |
| `pnpm test:integration` | Server routes in memory                               |
| `pnpm test:e2e`         | Server over real HTTP on a temporary loopback port    |
| `pnpm test:all`         | All suites, including E2E                             |
| `pnpm test:watch`       | Default suites in watch mode                          |
| `pnpm test:coverage`    | Default suites with V8 coverage per app               |

`pnpm check` runs lint, formatting checks, type checking and the default suites.
The E2E suite runs the same server layer as production with Effect's test listener.
It needs no running server and does not execute the production entry point or read `PORT`.

Vitest selects tests by filename anywhere in the owning app, including beside
the source code or under `test/`. Use one of these suffixes.

| Category    | Example                    |
| ----------- | -------------------------- |
| Unit        | `health.unit.test.ts`      |
| Contract    | `openapi.contract.test.ts` |
| Integration | `health.int.test.ts`       |
| E2E         | `health.e2e.test.ts`       |

Files named only `*.test.ts` without a category are skipped. When adding a new
category to an app, register it in that app's `vitest.config.ts` and package scripts.

Use `it` for plain assertions, `it.effect` for scoped Effect tests with test services,
and `it.live` for Effect tests that need the live clock. Both Effect helpers come
from `@effect/vitest`.
