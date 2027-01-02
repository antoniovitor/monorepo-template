import { Effect, ManagedRuntime } from "effect"
import { afterAll, beforeAll, beforeEach, inject } from "vitest"

import { getWorkerDatabase, testDatabase } from "../helpers/database.ts"
import { ensureWorkerDatabase, truncateTables } from "./postgres.ts"

const workerRuntime = ManagedRuntime.make(testDatabase)

function setupWorkerDatabase() {
  const adminUrl = inject("postgresAdminUrl")
  const { name: databaseName } = getWorkerDatabase()

  return Effect.gen(function* () {
    yield* ensureWorkerDatabase({ adminUrl, databaseName })
    yield* Effect.promise(() => workerRuntime.context())
  }).pipe(Effect.asVoid, Effect.runPromise)
}

beforeAll(setupWorkerDatabase)
beforeEach(() => workerRuntime.runPromise(truncateTables))
afterAll(() => workerRuntime.dispose())
