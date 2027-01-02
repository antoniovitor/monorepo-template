import { NodePath } from "@effect/platform-node"
import { afterAll, expect, it } from "@effect/vitest"
import { migrate } from "drizzle-orm/effect-postgres/migrator"
import { Effect, Layer, Redacted } from "effect"
import { Path } from "effect/Path"

import { Database, databaseLayer } from "../src/db/index.ts"
import { getWorkerDatabase, testDatabase } from "./helpers/database.ts"

it.live("connects Drizzle to this worker's cloned database", () =>
  Effect.gen(function* () {
    const db = yield* Database
    const rows = yield* db.execute("SELECT current_database() AS name", "objects")
    expect(rows).toEqual([{ name: getWorkerDatabase().name }])
  }).pipe(Effect.provide(testDatabase)),
)

it.live("fails during layer acquisition when the database is unavailable", () =>
  Effect.gen(function* () {
    const url = new URL("/missing_database", getWorkerDatabase().url)
    const layer = databaseLayer(Redacted.make(url.href))
    const error = yield* Layer.build(layer).pipe(Effect.scoped, Effect.flip)
    expect(error).toMatchObject({ message: expect.stringContaining("SELECT 1") })
  }),
)

// Re-applying the same fixture must preserve its journal, but never its test data.
it.live.each([1, 2])("resets rows and identities between tests (run %i)", () =>
  Effect.gen(function* () {
    const db = yield* Database
    const path = yield* Path
    yield* migrate(db, {
      migrationsFolder: path.resolve(import.meta.dirname, "./fixtures/migrations"),
      migrationsTable: "test_migrations",
    })
    const rows = yield* db.execute(
      "INSERT INTO test_identity DEFAULT VALUES RETURNING id",
      "objects",
    )
    expect(rows).toEqual([{ id: 1 }])
  }).pipe(Effect.provide([testDatabase, NodePath.layer])),
)

afterAll(() =>
  Effect.runPromise(
    Effect.gen(function* () {
      const db = yield* Database
      yield* db.execute("DROP TABLE IF EXISTS test_identity, drizzle.test_migrations")
    }).pipe(Effect.provide(testDatabase)),
  ),
)
