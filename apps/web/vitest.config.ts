import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    name: "unit",
    include: ["**/*.unit.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}"],
    },
  },
})
