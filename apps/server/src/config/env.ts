import { loadEnvFile } from "node:process"

import { Effect, Redacted, Result, Schema, SchemaTransformation } from "effect"

function isPostgresUrl(secret: Redacted.Redacted) {
  const url = URL.parse(Redacted.value(secret))
  if (url === null) return false
  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") return false
  return url.hostname !== "" && url.port !== "0" && url.pathname.length > 1
}

const Port = Schema.Int.check(
  Schema.isBetween({ minimum: 0, maximum: 65535 }, { expected: "a port number" }),
)

const EnvSchema = Schema.Struct({
  HOST: Schema.String.check(
    Schema.isPattern(/^\S+$/, { message: "Expected a host without whitespace" }),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed("0.0.0.0"))),
  PORT: Schema.String.check(
    Schema.isPattern(/^\d+$/, { message: "Expected a decimal port number" }),
  ).pipe(
    Schema.decodeTo(Port, SchemaTransformation.numberFromString),
    Schema.withDecodingDefaultType(Effect.succeed(3000)),
  ),
  DATABASE_URL: Schema.RedactedFromValue(Schema.String).check(
    Schema.makeFilter(isPostgresUrl, {
      message: "Expected a PostgreSQL URL with a host and database",
    }),
  ),
})

const decodeEnv = Schema.decodeUnknownResult(EnvSchema)

export function parseEnv(source: NodeJS.ProcessEnv) {
  const result = decodeEnv(source)
  if (Result.isFailure(result)) {
    throw new Error(`Invalid environment: ${result.failure.message}`)
  }
  return result.success
}
loadEnvFile(new URL("../../.env", import.meta.url))

const env = parseEnv(process.env)

export default env
