import { Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import type { TestContext } from "vitest"

import { Routes } from "../../src/routes.ts"
import { testDatabase } from "./database.ts"

export function createTestClient(context: TestContext) {
  const { handler, dispose } = HttpRouter.toWebHandler(
    Routes.pipe(Layer.provide(HttpServer.layerServices), Layer.provide(testDatabase)),
  )
  context.onTestFinished(() => dispose())
  return (path: string) => handler(new Request(new URL(path, "http://localhost")))
}
