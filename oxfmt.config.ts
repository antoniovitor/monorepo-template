import { defineConfig } from "oxfmt"

export default defineConfig({
  semi: false,
  sortImports: true,
  ignorePatterns: ["repos/**", "pnpm-lock.yaml"],
})
