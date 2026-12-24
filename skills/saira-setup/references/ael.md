# AEL (`ael.sh`) Integration Reference

Single authoritative reference for wiring AEL (`0xff-ai/ael`) into a target repository's `docs/agents/harness.md`.

## When to Enable

- **Production-ready stacks:** TypeScript/JS, Rust, C.
- **Experimental (opt-in):** Python, Go.
- **Not supported:** C#/.NET (use the Markdown baseline).
- Activate automatically when `.ael/kcl.mod` already exists in the repository, or on explicit user opt-in for a supported stack.

## Four Mandatory Rules

1. **Schema and CLI layer only:** Configure AEL strictly as the offline typed schema and CLI oracle (`.ael/`, `ael contract <file>`, `ael check`, `ael doc`, `ael scan`). Omit AEL's bundled workflow skills so they do not compete with `saira-*`.
2. **Single source of truth when `.ael/` is active:**
   - `.ael/` owns component boundaries (`owns`/`forbids`), invariants (`ael.Invariant`), and architectural decisions (`ael.Decision` including `rejected_alternatives`).
   - `GLOSSARY.md` (if present) holds shared domain vocabulary only.
   - Avoid duplicating active `.ael/` decisions in prose `docs/adr/` files.
3. **Fail-closed compliance Sensor:** When `.ael/kcl.mod` is committed in a repository and the `ael` binary is missing on the host, downstream skills (`saira-implement`, `saira-implement-spec`, `saira-review`, `saira-close-spec`) report `BLOCKED` rather than silently skipping `ael check`.
4. **Progressive disclosure:** Record the exact AEL commands once in the target repository's `docs/agents/harness.md` so other skills read them from there with zero overhead on non-AEL repos.

## Known Real-World Caveats (Check Before Enabling)

- **Comment-baseline gate collision:** Repositories enforcing a comment-baseline or no-new-comments ratchet will reject inline `// @ael-label` anchors unless the gate explicitly exempts `@ael-label` lines. Prefer glob/AST `impl.symbol` bindings first, or add the exemption before introducing `@ael-label`.
- **Transitive manifest/feature graphs:** Tree-sitter static bindings cannot verify transitive `Cargo.toml` feature graphs or runtime dependency injection. Keep dedicated manifest/boundary checks (such as `cargo tree` / engine-isolation scripts) active alongside `ael check`.

## Commands to Record in `docs/agents/harness.md`

- **Guide (before editing governed files):** `ael contract <file>`
- **Sensor (Hand-Off & CI):** `ael check`
- **Offline schema reference for agents:** `ael doc`
- **Initial discovery on existing repo (one-time):** `ael scan`
- **Windows installation:** Native Windows binaries are published on `0xff-ai/ael` GitHub Releases (no POSIX shell required).
