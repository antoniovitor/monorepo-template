import { Api } from "api"
import { OpenApi } from "effect/http-api"
import { expect, it } from "vitest"

import { createTestClient } from "./helpers/server.ts"

it("GET /openapi.json serves the API specification", async (context) => {
  const get = createTestClient(context)
  const response = await get("/openapi.json")
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual(OpenApi.fromApi(Api))
})
