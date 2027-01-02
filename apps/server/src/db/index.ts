import { PgClient } from "@effect/sql-pg"
import { sql } from "drizzle-orm"
import * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Context, Effect, Layer } from "effect"
import type { Redacted } from "effect/Redacted"

export class Database extends Context.Service<Database, PgDrizzle.EffectPgDatabase>()(
  "server/db/Database",
) {}

function checkDatabaseConnection(db: PgDrizzle.EffectPgDatabase) {
  return db.execute(sql`SELECT 1`).pipe(Effect.asVoid)
}

const makeDatabase = PgDrizzle.makeWithDefaults().pipe(Effect.tap(checkDatabaseConnection))

export function databaseLayer(url: Redacted) {
  const postgres = PgClient.layer({ url })
  return Layer.effect(Database, makeDatabase).pipe(Layer.provide(postgres))
}
