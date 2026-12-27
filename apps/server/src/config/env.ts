import { loadEnvFile } from "node:process"

import { Effect, Result, Schema, SchemaTransformation } from "effect"

const Env = Schema.Struct({
  HOST: Schema.String.check(
    Schema.isPattern(/^\S+$/, { message: "Expected a host without whitespace" }),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed("0.0.0.0"))),
  PORT: Schema.String.check(
    Schema.isPattern(/^\d+$/, { message: "Expected a decimal port number" }),
  ).pipe(
    Schema.decodeTo(Schema.Port, SchemaTransformation.numberFromString),
    Schema.withDecodingDefaultType(Effect.succeed(3000)),
  ),
})

const decodeEnv = Schema.decodeUnknownResult(Env)

function readServerEnv() {
  loadEnvFile(new URL("../../.env", import.meta.url))
  return process.env
}

export function loadEnv(source: NodeJS.ProcessEnv = readServerEnv()) {
  const result = decodeEnv(source)
  if (Result.isFailure(result)) {
    throw new Error(`Invalid environment: ${result.failure.message}`)
  }
  return result.success
}
