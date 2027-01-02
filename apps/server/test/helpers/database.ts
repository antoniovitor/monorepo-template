import { Config, Effect, Layer, Redacted } from "effect"
import { inject } from "vitest"

import { databaseLayer } from "../../src/db/index.ts"
import { workerDatabase } from "../setup/postgres.ts"

export function getWorkerDatabase() {
  const adminUrl = inject("postgresAdminUrl")
  // Pool slots are reused across files even when Vitest replaces the worker process.
  const poolId = Effect.runSync(Config.Int("VITEST_POOL_ID"))

  return workerDatabase({ adminUrl, poolId })
}

export const testDatabase = Layer.suspend(() =>
  databaseLayer(Redacted.make(getWorkerDatabase().url)),
)
