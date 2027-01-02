import babel from "@rolldown/plugin-babel"
import react, { reactCompilerPreset } from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  devtools: {
    apply: "serve",
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
