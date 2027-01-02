import { Redacted, Schema } from "effect"
import { afterAll, expect, it, vi } from "vitest"

import env, { parseEnv } from "@/config/env.ts"

// The default export is validated at import time, before any test hooks run.
vi.mock("node:process", () => ({ loadEnvFile: vi.fn() }))
const validEnv = vi.hoisted(() => {
  const DATABASE_URL = "postgresql://app:secret@localhost/app"
  vi.stubEnv("DATABASE_URL", DATABASE_URL)
  vi.stubEnv("HOST", undefined)
  vi.stubEnv("PORT", undefined)
  return { DATABASE_URL }
})

afterAll(() => vi.unstubAllEnvs())

it("exports the validated environment with defaults", () => {
  expect(env.HOST).toBe("0.0.0.0")
  expect(env.PORT).toBe(3000)
  expect(Redacted.value(env.DATABASE_URL)).toBe(validEnv.DATABASE_URL)
})

it.each(["postgresql", "postgres"])("accepts and redacts %s URLs", (protocol) => {
  const DATABASE_URL = protocol + "://app:secret@localhost/app"
  const decoded = parseEnv({ DATABASE_URL })
  expect(Redacted.value(decoded.DATABASE_URL)).toBe(DATABASE_URL)
  const toJson = Schema.encodeSync(Schema.fromJsonString(Schema.Unknown))
  expect(toJson(decoded)).not.toContain("secret")
})

it("requires DATABASE_URL", () => {
  expect(() => parseEnv({})).toThrow(/DATABASE_URL/)
})

it.each([
  "",
  "invalid",
  "https://app:secret@localhost/app",
  "postgres://app:secret@localhost",
  "postgres:///app",
  "postgres://localhost:0/app",
])("rejects invalid database URL %j without leaking credentials", (DATABASE_URL) => {
  const decode = () => parseEnv({ DATABASE_URL })
  expect(decode).toThrow(/DATABASE_URL/)
  expect(decode).not.toThrow(/secret/)
})

it("binds to all IPv4 interfaces when HOST is absent", () => {
  expect(parseEnv(validEnv).HOST).toBe("0.0.0.0")
})

it.each(["localhost", "127.0.0.1", "::1"])("uses HOST=%s", (HOST) => {
  expect(parseEnv({ ...validEnv, HOST }).HOST).toBe(HOST)
})

it.each(["", " ", "local host"])("rejects HOST=%j", (HOST) => {
  expect(() => parseEnv({ ...validEnv, HOST })).toThrow(/HOST/)
})

it("defaults to port 3000 when PORT is absent", () => {
  expect(parseEnv(validEnv).PORT).toBe(3000)
})

it.each([0, 8080, 65535])("uses PORT=%i as a numeric port", (port) => {
  expect(parseEnv({ ...validEnv, PORT: String(port) }).PORT).toBe(port)
})

it.each(["", " ", "-1", "1.5", "65536", "http", "0x50", "1e3"])("rejects PORT=%j", (PORT) => {
  expect(() => parseEnv({ ...validEnv, PORT })).toThrow(/PORT/)
})

it("only exposes declared environment variables", () => {
  expect(parseEnv({ ...validEnv, UNRELATED: "value" })).not.toHaveProperty("UNRELATED")
})
