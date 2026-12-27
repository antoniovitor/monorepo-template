import { defineConfig } from "oxlint"

export default defineConfig({
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  options: {
    typeAware: true,
    typeCheck: true,
    reportUnusedDisableDirectives: "error",
  },
  ignorePatterns: ["repos/**"],
  overrides: [
    {
      files: ["**/src/**/*.ts"],
      excludeFiles: ["**/src/config/env.ts"],
      rules: {
        "no-restricted-properties": [
          "error",
          {
            object: "process",
            property: "env",
            message: "Read validated environment variables through config/env.ts.",
          },
        ],
      },
    },
  ],
})
