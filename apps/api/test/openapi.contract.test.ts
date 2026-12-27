import { expect, it } from "@effect/vitest"
import { OpenApi } from "effect/http-api"

import { Api } from "../src/main.ts"

it("documents GET /health as a 200 JSON response with a required ok status", () => {
  const operation = OpenApi.fromApi(Api).paths["/health"]?.get
  expect(operation?.responses["200"]?.content?.["application/json"]?.schema).toMatchObject({
    type: "object",
    required: ["status"],
    properties: { status: { type: "string", enum: ["ok"] } },
  })
})
