import { configDefaults, defineConfig } from "vitest/config"

const databaseTests = {
  globalSetup: "./test/setup/global.ts",
  setupFiles: ["./test/setup/database.ts"],
  maxConcurrency: 1,
  hookTimeout: 30000,
}

export default defineConfig({
  test: {
    forceRerunTriggers: [
      ...configDefaults.forceRerunTriggers,
      "**/src/db/migrations/*/migration.sql",
    ],
    projects: [
      {
        test: {
          name: "unit",
          include: ["**/*.unit.test.ts"],
        },
      },
      {
        test: {
          ...databaseTests,
          name: "integration",
          include: ["**/*.int.test.ts"],
        },
      },
      {
        test: {
          ...databaseTests,
          name: "e2e",
          include: ["**/*.e2e.test.ts"],
          testTimeout: 30000,
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["**/*.test.ts"],
    },
  },
})
