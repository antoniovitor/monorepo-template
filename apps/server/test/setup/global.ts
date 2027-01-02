import { NodeFileSystem, NodePath } from "@effect/platform-node"
import { PostgreSqlContainer } from "@testcontainers/postgresql"
import { Effect, Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import type { TestProject } from "vitest/node"

import { migrationFingerprint } from "../../src/db/migrate.ts"
import { rebuildTemplate } from "./postgres.ts"

declare module "vitest" {
  interface ProvidedContext {
    postgresAdminUrl: string
  }
}

const PlatformLayer = Layer.merge(NodeFileSystem.layer, NodePath.layer)

const startPostgresContainer = Effect.promise(() =>
  new PostgreSqlContainer("postgres:18")
    .withDatabase("postgres")
    .withPassword(SecureRandom.randomHexUnsafe(24))
    .start(),
)

function createTemplateRefresher(adminUrl: string) {
  let appliedFingerprint: string | undefined

  return Effect.gen(function* () {
    const fingerprint = yield* migrationFingerprint
    if (fingerprint === appliedFingerprint) return

    // A failed rebuild must be retried even if the migration is reverted.
    appliedFingerprint = undefined
    yield* rebuildTemplate(adminUrl)
    appliedFingerprint = fingerprint
  })
}

export default function setup(project: TestProject) {
  const start = Effect.gen(function* () {
    const container = yield* startPostgresContainer
    const adminUrl = container.getConnectionUri()
    const stopContainer = Effect.promise(() => container.stop()).pipe(Effect.asVoid)
    const refreshTemplate = createTemplateRefresher(adminUrl)

    yield* refreshTemplate.pipe(Effect.onError(() => stopContainer))

    return { adminUrl, refreshTemplate, stopContainer }
  })

  return start
    .pipe(Effect.provide(PlatformLayer), Effect.runPromise)
    .then(({ adminUrl, refreshTemplate, stopContainer }) => {
      project.provide("postgresAdminUrl", adminUrl)
      project.onTestsRerun(() =>
        refreshTemplate.pipe(Effect.provide(PlatformLayer), Effect.runPromise),
      )

      return () => Effect.runPromise(stopContainer)
    })
}
