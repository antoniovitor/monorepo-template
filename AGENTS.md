# Repository instructions

Never create a file by hand when a CLI can generate it. Run the appropriate generator first, then customize its output as needed. Examples include `pnpm init`, `pnpm exec oxlint --init`, and `pnpm exec drizzle-kit generate`.

Review the full lint and typecheck output, including Effect diagnostics. Both commands can succeed with warnings. Run `pnpm exec oxlint --deny-warnings` on the files you changed, address new warnings, and report any that remain.

Import Effect services and types from their module subpath (e.g., `import { FileSystem } from "effect/FileSystem"`, `import { Path } from "effect/Path"`, `import type { Redacted } from "effect/Redacted"`) when doing so avoids redundant `Module.Module` qualification at call sites (`yield* FileSystem` instead of `yield* FileSystem.FileSystem`).
