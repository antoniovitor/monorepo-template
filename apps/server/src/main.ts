import { createServer } from "node:http"

import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Layer } from "effect"

import { Server } from "./routes.ts"

const Live = Server.pipe(
  Layer.provide(
    NodeHttpServer.layer(createServer, {
      host: "0.0.0.0",
      port: Number(process.env.PORT ?? 3000),
    }),
  ),
)

Layer.launch(Live).pipe(NodeRuntime.runMain)
