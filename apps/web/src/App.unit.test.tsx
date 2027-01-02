import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"

import { App } from "@/App.tsx"

// MemoryRouter starts at "/" without requiring a browser.
vi.mock(import("react-router"), (importOriginal) =>
  importOriginal().then((router) => ({
    ...router,
    BrowserRouter: router.MemoryRouter,
  })),
)

it("renders Home at /", () => {
  expect(renderToStaticMarkup(<App />)).toContain("Home")
})
