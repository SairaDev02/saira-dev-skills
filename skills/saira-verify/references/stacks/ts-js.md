# Stack Profile: TypeScript / JavaScript

Reference profile for `saira-verify` and `saira-setup` on TypeScript and JavaScript repositories.

## Context Layers Readiness
- **CodeGraph:** Full support (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, callbacks, and UI re-render edges).
- **AEL:** Production-ready (Tree-sitter TS/JS pack).
- **`saira-research` local sources:** `package.json` + lockfile (`pnpm-lock.yaml` / `package-lock.json` / `bun.lock`) -> `node_modules/<pkg>/**/*.d.ts` before web docs.

## 4-Tier Sensors

### Inner-Loop
- **Formatter (runs before file-size check):** `npx biome format --check .` or `npx prettier --check .`
- **Structural file-size gate:** `<= 30,000` LF-normalized UTF-8 bytes on `src/**/*.{ts,tsx,js,jsx}` (excluding `dist/`, `build/`, `*.d.ts`, `*.min.js`, lockfiles, snapshots).
- **Typecheck & lint:** `npx tsc --noEmit` and `npx biome check .` (or `npx eslint .`).
- **Quick tests:** `npx vitest run <changed-spec>` or `npx jest <changed-spec>`.

### Hand-Off
- **Full suite:** `npx vitest run` (or `npx jest`).
- **Layer 2 (`fast-check`):**
  - Pure properties: `fc.assert(fc.property(...), { numRuns: 200 })`.
  - Stateful systems: `fc.commands` + `fc.modelRun` / `fc.asyncModelRun`.
  - Concurrency/async DST: `fc.scheduler()` with deterministic seed logging (`{ seed, path }`).
- **Layer 3 (`Stryker` incremental diff-scoped):**
  - Run once on the merged integration branch or CI: `npx stryker run --incremental --since=origin/main` (scope `mutate` globs to pure domain/service modules; exclude generated/UI-boilerplate files).
- **Layer 4 (High core only):** Runtime schema contracts (`zod` / JSON Schema) + optional `Z3` / `Cedar` for auth or policy logic.

## Gotchas
- Pin `fast-check` failing seeds (`{ seed: <N>, path: "<P>" }`) into a regression test whenever a counterexample surfaces.
- Keep `vitest` / `jest` test counts explicit in the runtime verification ledger (watch for `.skip` or `.only` deltas).
