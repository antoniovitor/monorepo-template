import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api"

export const HealthResponse = Schema.Struct({ status: Schema.Literal("ok") })

const System = HttpApiGroup.make("system").add(
  HttpApiEndpoint.get("health", "/health", {
    success: HealthResponse,
  }),
)

export const Api = HttpApi.make("api").add(System)
