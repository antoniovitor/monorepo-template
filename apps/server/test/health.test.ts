import assert from "node:assert/strict"
import { test } from "node:test"

import { Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"

import { Routes } from "../src/routes.ts"

await test("GET /health returns the server status", async (t) => {
  const { handler, dispose } = HttpRouter.toWebHandler(
    Routes.pipe(Layer.provide(HttpServer.layerServices)),
  )
  t.after(() => dispose())

  const response = await handler(new Request("http://localhost/health"))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: "ok" })
})
