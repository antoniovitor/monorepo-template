import { expect, it } from "vitest"

import { createTestClient } from "./helpers/server.ts"

it("GET /health returns the server status as JSON", async (context) => {
  const get = createTestClient(context)
  const response = await get("/health")
  expect(response.status).toBe(200)
  expect(response.headers.get("content-type")).toMatch(/^application\/json\b/)
  expect(await response.json()).toEqual({ status: "ok" })
})

it("returns 404 for an unknown route", async (context) => {
  const get = createTestClient(context)
  expect((await get("/missing")).status).toBe(404)
})
