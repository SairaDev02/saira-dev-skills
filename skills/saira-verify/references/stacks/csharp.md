# Stack Profile: C# / .NET

Reference profile for `saira-verify` and `saira-setup` on C# and .NET repositories.

## Context Layers Readiness
- **CodeGraph:** Full support (`.cs`, `.cshtml`, `.razor` with Blazor component linking).
- **AEL:** Not supported (use the Markdown baseline in `docs/agents/harness.md`, `GLOSSARY.md`, and `docs/adr/`).
- **`saira-research` local sources:** `*.csproj` / `Directory.Packages.props` / `packages.lock.json` -> NuGet global package cache XML docs/metadata before Microsoft Learn / library docs.

## 4-Tier Sensors

### Inner-Loop
- **Formatter (runs before file-size check):** `dotnet format --verify-no-changes`
- **Structural file-size gate:** `<= 30,000` LF-normalized UTF-8 bytes on production `src/**/*.cs` (excluding `obj/`, `bin/`, `*.Designer.cs`, `*.g.cs`, EF Core migrations, generated OpenAPI clients).
- **Build & analyzers:** `dotnet build --no-restore -warnaserror` (with `<Nullable>enable</Nullable>` and Roslyn analyzers).
- **Quick tests:** `dotnet test --no-build --filter "<target>"` (never submit a filtered run as Hand-Off).

### Hand-Off
- **Full suite:** `dotnet test --no-build` (record exact `Passed / Failed / Skipped` counts).
- **Layer 2 (`FsCheck` & deterministic simulation):**
  - Pure properties & state machines: `FsCheck` (`FsCheck.Xunit` / `FsCheck.NUnit`), logging `Replay = "(seed1, seed2)"` on failures.
  - Async/time-sensitive logic: inject `TimeProvider` (`FakeTimeProvider`) and seeded `Random` for deterministic simulation.
- **Layer 3 (`Stryker.NET` diff-scoped, integration branch / CI only):**
  - Never run in the inner loop or concurrently across parallel worktrees.
  - *Medium:* Optional or CI-only on pure domain projects.
  - *High:* Required once on the merged integration branch or CI: `dotnet stryker --since:origin/main --project <Domain.csproj>` (excluding DTO/DI-wiring boilerplate in `stryker-config.json`).
- **Layer 4 (High core only):** Selective `TLA+` or `Z3` for financial, locking, or distributed state protocols.

## Gotchas
- Watch for newly added `[Fact(Skip = ...)]` or `[Ignore]` attributes in the anti-no-op verification ledger.
- Pin `packages.lock.json` and pass `--locked-mode` on `dotnet restore` in CI for reproducible builds.
