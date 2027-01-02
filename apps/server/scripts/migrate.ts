import { NodeFileSystem, NodePath, NodeRuntime } from "@effect/platform-node"
import { Effect } from "effect"

import env from "@/config/env.ts"
import { databaseLayer } from "@/db/index.ts"
import { runMigrations } from "@/db/migrate.ts"

runMigrations.pipe(
  Effect.provide([databaseLayer(env.DATABASE_URL), NodeFileSystem.layer, NodePath.layer]),
  NodeRuntime.runMain,
)
