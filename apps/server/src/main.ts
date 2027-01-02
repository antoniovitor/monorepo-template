import { createServer } from "node:http"

import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Layer } from "effect"

import env from "./config/env.ts"
import { databaseLayer } from "./db/index.ts"
import { Server } from "./routes.ts"

const Live = Server.pipe(
  Layer.provide(NodeHttpServer.layer(createServer, { host: env.HOST, port: env.PORT })),
  Layer.provide(databaseLayer(env.DATABASE_URL)),
)

Layer.launch(Live).pipe(NodeRuntime.runMain)
