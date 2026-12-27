import { createServer } from "node:http"

import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Layer } from "effect"
import { HttpRouter } from "effect/http"

import { Routes } from "./routes.ts"

const Server = HttpRouter.serve(Routes).pipe(
  Layer.provide(
    NodeHttpServer.layer(createServer, {
      host: "0.0.0.0",
      port: Number(process.env.PORT ?? 3000),
    }),
  ),
)

Layer.launch(Server).pipe(NodeRuntime.runMain)
