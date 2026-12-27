import { createServer } from "node:http"

import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Layer } from "effect"

import { loadEnv } from "./config/env.ts"
import { Server } from "./routes.ts"

const env = loadEnv()

const Live = Server.pipe(
  Layer.provide(NodeHttpServer.layer(createServer, { host: env.HOST, port: env.PORT })),
)

Layer.launch(Live).pipe(NodeRuntime.runMain)
