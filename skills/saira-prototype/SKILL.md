---
name: saira-prototype
description: Build a quarantined throwaway prototype on a prototype branch to answer a design question before writing a spec.
disable-model-invocation: true
---

Answer a concrete design, interaction, or state-ergonomics question quickly with throwaway code quarantined outside production branches and deterministic release gates.

## 1. Lock the Question and Quarantine Branch

1. State the exact single question the prototype must answer (confirm with the user if ambiguous).
2. Check `docs/agents/harness.md` for repository prototype path conventions or path-guard invariants (such as `prototype/`, `examples/prototype/`, or `.scratch/prototype/`).
3. **Branch quarantine (mandatory):** Create or switch to a dedicated throwaway branch `prototype/<id>-<slug>` off the current base branch. Never author prototype code on `main` or an active `spec/*` integration branch.
4. **Harness suspension:** While on `prototype/<id>-<slug>`, suspend `saira-verify`, `saira-review`, test-writing, and non-compilation Sensors (such as file-size or comment ratchets) so iteration stays fast.

## 2. Pick the Prototype Shape

Read [references/branches.md](references/branches.md) and execute the matching branch:

- **Logic / State Model ("Does this state machine or algorithm feel right?"):** Build a self-contained single HTML file (or minimal runnable script) with free-play controls and guided walkthroughs that surface full state after every action.
- **Web UI ("What should this interface look and feel like?"):** Build 2 to 4 radically different layout/interaction variants on one throwaway route with an instant switcher.
- **Native / CLI / Engine Spike ("How does this feel in a native/game/CLI runtime?"):** Build a minimal single-command runnable target (such as `cargo run --example <proto>`, a quarantined `prototype/` target, or a standalone CLI script) that renders or prints live state.

## 3. Keep It Throwaway and Runnable

- **Clearly marked:** Place prototype files inside a clearly marked prototype path or filename so path-guard invariants prevent them from ever merging into `main`.
- **One command to run:** Leave an exact single command (or double-clickable HTML file) requiring zero setup gymnastics.
- **In-memory state by default:** Skip production persistence, error handling beyond runnability, tests, and abstractions. If testing persistence itself, use a clearly named scratch file or database under `.scratch/`.
- **Surface state visibly:** Print or render the full relevant state on every action or variant switch so the user can judge behavior directly.

## 4. Capture the Verdict and Hand Off Cleanly

1. Commit the completed prototype on `prototype/<id>-<slug>` as a primary reference artifact (never merge this branch into `main`).
2. Record the **question asked, observed verdict, key constraints learned, and branch pointer** on the originating issue, `saira-grill` summary, or `saira-spec` input.
3. Switch back to the working/base branch cleanly. All validated decisions enter production through `saira-spec` and `saira-verify`, never by copying throwaway prototype code verbatim.
