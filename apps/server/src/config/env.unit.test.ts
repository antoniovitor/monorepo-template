import { expect, it } from "vitest"

import { loadEnv } from "./env.ts"

it("binds to all IPv4 interfaces when HOST is absent", () => {
  expect(loadEnv({}).HOST).toBe("0.0.0.0")
})

it.each(["localhost", "127.0.0.1", "::1"])("uses HOST=%s", (HOST) => {
  expect(loadEnv({ HOST }).HOST).toBe(HOST)
})

it.each(["", " ", "local host"])("rejects HOST=%j", (HOST) => {
  expect(() => loadEnv({ HOST })).toThrow(/HOST/)
})

it("defaults to port 3000 when PORT is absent", () => {
  expect(loadEnv({}).PORT).toBe(3000)
})

it.each([0, 8080, 65535])("uses PORT=%i as a numeric port", (port) => {
  expect(loadEnv({ PORT: String(port) }).PORT).toBe(port)
})

it.each(["", " ", "-1", "1.5", "65536", "http", "0x50", "1e3"])("rejects PORT=%j", (PORT) => {
  expect(() => loadEnv({ PORT })).toThrow(/PORT/)
})

it("only exposes declared environment variables", () => {
  expect(loadEnv({ UNRELATED: "value" })).not.toHaveProperty("UNRELATED")
})
