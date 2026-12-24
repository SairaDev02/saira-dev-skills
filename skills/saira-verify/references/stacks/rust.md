# Stack Profile: Rust

Reference profile for `saira-verify` and `saira-setup` on Rust workspaces and crates.

## Context Layers Readiness
- **CodeGraph:** Full support (`.rs` Tree-sitter graph + Windows auto-sync).
- **AEL:** Production-ready (Tree-sitter Rust pack). Note: Tree-sitter AEL does not verify transitive `Cargo.toml` feature graphs; keep dedicated `cargo tree` / crate-boundary checks active.
- **`saira-research` local sources:** `Cargo.toml` + `Cargo.lock` (resolve the **exact version linked by the target workspace crate** when multiple versions of one crate coexist, plus **enabled feature flags**) -> `~/.cargo/registry/src/` before `docs.rs`.

## 4-Tier Sensors

### Inner-Loop
- **Always pass `--locked`** on Cargo commands (`cargo nextest`, `cargo clippy`, `cargo tree`) so stale `Cargo.lock` fails loudly instead of silently rewriting.
- **Formatter (runs before file-size check):** `cargo fmt --all -- --check`
- **Structural file-size gate:** `<= 30,000` LF-normalized UTF-8 bytes (or stricter existing repo cap) on production `**/src/**/*.rs` (excluding `target/`, `Cargo.lock`, generated files, large integration tests/fixtures, and non-code assets like `.ron`/`.wgsl`).
- **Lint:** `cargo clippy --workspace --all-targets --locked -- -D warnings`
- **Quick tests (two-speed nextest):** `NEXTEST_PROFILE=quick cargo nextest run --workspace --locked` (or targeted `-p <crate>` during iteration).

### Hand-Off
- **Full local suite:** `cargo nextest run --workspace --locked` (or `cargo test --workspace --locked` when nextest is absent).
- **Layer 2 (`proptest` & seeded DST):**
  - Pure & state-machine properties: `proptest` with explicit deterministic seeds and no accidental unseeded randomness.
  - Concurrency / async / storage protocols: seeded DST harness (simulated clock/RNG/fault schedule) logging failing seeds for exact replay.
  - GUI / game-engine / ECS crates: distinguish headless unit tests from production schedule-ambiguity checks, scriptable E2E harnesses, and software-rasterizer visual tests (document pixel tolerances in `harness.md`; record real-GPU/audio checks as Accepted Unverified Residuals).
- **Layer 3 (`cargo-mutants` cost-controlled OR sensitivity `--self-test` opt-out):**
  - **Never** run `cargo-mutants` in the inner loop, **never** run it concurrently inside parallel worktrees, and **never** target heavy GUI/framework crates. Scope strictly to pure domain/logic crates.
  - *Low:* Never run `cargo-mutants`.
  - *Medium:* Optional or CI-only on pure logic crates.
  - *High:* Required once on the merged integration branch or CI (unless the repo explicitly opts out in `harness.md` via sensitivity `--self-test` / fault-injection suites):
    - Command pattern: `cargo mutants --in-diff .scratch/pr.diff -p <crate> --test-tool=nextest --baseline=skip --timeout 120`
    - Required cost controls: `[profile.mutants]` with `debug = "none"` (and fast linker `lld`/`rust-lld`), `CARGO_INCREMENTAL=1`, capped `PROPTEST_CASES=32` during mutation runs, and `.cargo/mutants.toml` excluding logging/formatting/`Debug`/`Display` noise.
- **Layer 4 (High core only):** Selective `Kani`, `Verus`, or `TLA+` for unsafe invariants, parsers, or concurrency protocols.

## Worktree & Windows Hazards
- **Never share `CARGO_TARGET_DIR`** across worktrees (risk of linking artifacts from another worktree's source).
- **Serialize cold builds** on large workspaces (`serialize_cold_builds: true`, `max_parallel_worktrees: 1-2`) to avoid Windows CPU/disk contention and 60+ GB `target/` bloat.
- Check `.git/info/exclude` for local-only `.cargo/config.toml` wrappers or `sccache` settings before spawning worktrees.
- Watch CI debug-symbol disk exhaustion (`debug = "line-tables-only"` or `CARGO_PROFILE_DEV_DEBUG=0`).
