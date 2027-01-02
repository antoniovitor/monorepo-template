import { migrate } from "drizzle-orm/effect-postgres/migrator"
import { readMigrationFiles } from "drizzle-orm/migrator"
import { Array, Effect, pipe } from "effect"
import { FileSystem } from "effect/FileSystem"
import { Path } from "effect/Path"

import { Database } from "@/db/index.ts"

function migrationsFolder(path: Path) {
  return path.resolve(import.meta.dirname, "./migrations")
}

export const migrationFingerprint = Effect.gen(function* () {
  const fs = yield* FileSystem
  const path = yield* Path
  const folder = migrationsFolder(path)

  // The first migration can create this directory while Vitest is watching.
  if (!(yield* fs.exists(folder))) return ""

  return pipe(
    readMigrationFiles({ migrationsFolder: folder }),
    Array.map(({ name, hash }) => `${name}:${hash}`),
    Array.join(","),
  )
})

export const runMigrations = Effect.gen(function* () {
  const fs = yield* FileSystem
  const path = yield* Path
  const folder = migrationsFolder(path)

  if (!(yield* fs.exists(folder))) return

  const db = yield* Database
  yield* migrate(db, { migrationsFolder: folder })
})
