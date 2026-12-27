import { NodeHttpServer } from "@effect/platform-node"
import { expect, it } from "@effect/vitest"
import { Effect, Layer } from "effect"
import { HttpClient } from "effect/http"

import { Server } from "../src/routes.ts"

it.live("GET /health responds over HTTP", () =>
  Effect.gen(function* () {
    const response = yield* HttpClient.get("/health")
    expect(response.status).toBe(200)
    expect(yield* response.json).toEqual({ status: "ok" })
  }).pipe(Effect.provide(Server.pipe(Layer.provideMerge(NodeHttpServer.layerTest)))),
)
