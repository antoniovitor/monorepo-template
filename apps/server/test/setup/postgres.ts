import { sql } from "drizzle-orm"
import { Array, Effect, Layer, Redacted } from "effect"

import { Database, databaseLayer } from "../../src/db/index.ts"
import { runMigrations } from "../../src/db/migrate.ts"

const TEMPLATE_DATABASE = "test_template"
const WORKER_DATABASE_PREFIX = "worker_"
const WORKER_DATABASE_PATTERN = `^${WORKER_DATABASE_PREFIX}[0-9]+$`

function databaseUrl(adminUrl: string, databaseName: string) {
  return new URL(`/${databaseName}`, adminUrl).href
}

// Scopes a dedicated connection so sessions close immediately after administrative steps.
function withDatabase<A, E, R>(url: string, effect: Effect.Effect<A, E, Database | R>) {
  const layer = Layer.effectDiscard(effect).pipe(Layer.provide(databaseLayer(Redacted.make(url))))
  return Layer.build(layer).pipe(Effect.scoped)
}

export function workerDatabase({ adminUrl, poolId }: { adminUrl: string; poolId: number }) {
  const name = `${WORKER_DATABASE_PREFIX}${poolId}`
  return { name, url: databaseUrl(adminUrl, name) }
}

// Every worker is a clone of the template, so schema changes invalidate them all.
const recreateTemplate = Effect.gen(function* () {
  const admin = yield* Database
  const databases = yield* admin.execute<{ datname: string }>(
    sql`
      SELECT datname FROM pg_database
      WHERE datname = ${TEMPLATE_DATABASE} OR datname ~ ${WORKER_DATABASE_PATTERN}
    `,
    "objects",
  )

  for (const { datname } of databases) {
    yield* admin.execute(sql`DROP DATABASE ${sql.identifier(datname)}`)
  }
  yield* admin.execute(sql`CREATE DATABASE ${sql.identifier(TEMPLATE_DATABASE)}`)
})

const cloneTemplate = Effect.fn(function* (databaseName: string) {
  const admin = yield* Database
  const existing = yield* admin.execute(
    sql`SELECT 1 FROM pg_database WHERE datname = ${databaseName}`,
    "objects",
  )
  if (existing.length > 0) return

  const target = sql.identifier(databaseName)
  const template = sql.identifier(TEMPLATE_DATABASE)
  yield* admin.execute(sql`CREATE DATABASE ${target} TEMPLATE ${template}`)
})

// Each step closes its connection before the next runs so PostgreSQL can clone the template.
export const rebuildTemplate = Effect.fn(function* (adminUrl: string) {
  const templateUrl = databaseUrl(adminUrl, TEMPLATE_DATABASE)

  yield* withDatabase(adminUrl, recreateTemplate)
  yield* withDatabase(templateUrl, runMigrations)
})

export function ensureWorkerDatabase(options: { adminUrl: string; databaseName: string }) {
  return withDatabase(options.adminUrl, cloneTemplate(options.databaseName))
}

export const truncateTables = Effect.gen(function* () {
  const db = yield* Database
  const tables = yield* db.execute<{ schemaname: string; tablename: string }>(
    sql`
      SELECT schemaname, tablename FROM pg_tables
      WHERE schemaname NOT IN ('information_schema', 'drizzle')
        AND schemaname !~ '^pg_'
    `,
    "objects",
  )
  if (tables.length === 0) return

  const qualifiedNames = Array.map(
    tables,
    ({ schemaname, tablename }) => sql`${sql.identifier(schemaname)}.${sql.identifier(tablename)}`,
  )
  const tableList = sql.join(qualifiedNames, sql`, `)
  yield* db.execute(sql`TRUNCATE ${tableList} RESTART IDENTITY CASCADE`)
})
