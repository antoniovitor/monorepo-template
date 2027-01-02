import { Schema } from "effect"
import { expect, it } from "vitest"

import { HealthResponse } from "./main.ts"

const decode = Schema.decodeUnknownSync(HealthResponse)

it("accepts a healthy status", () => {
  expect(decode({ status: "ok" })).toEqual({ status: "ok" })
})

it("rejects an unknown status", () => {
  expect(() => decode({ status: "down" })).toThrow()
})

it("requires a status", () => {
  expect(() => decode({})).toThrow()
})
