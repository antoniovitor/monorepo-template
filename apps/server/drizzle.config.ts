import { defineConfig } from "drizzle-kit"
import { Redacted } from "effect"

import env from "./src/config/env.ts"

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schemas/*",
  out: "./src/db/migrations",
  dbCredentials: { url: Redacted.value(env.DATABASE_URL) },
})
