# Prototype Branches (`saira-prototype`)

Select the single branch that matches the design question being answered.

## 1. Logic / State Model Branch

Use when testing whether a state machine, parser rule, scheduling algorithm, or domain interaction model feels right before writing `saira-spec`.

- **Artifact:** One self-contained `.html` file (zero build step, opens directly in a browser) or a single-command local script if the domain requires native types.
- **Controls:** Provide both **free-play action buttons** (triggering every valid and edge-case transition) and **tabbed guided walkthroughs** that step through tricky scenarios automatically.
- **Visibility:** Render the complete current state, last transition, invariant status, and event log after every click so edge cases are obvious without reading code.

## 2. Web UI Exploration Branch

Use when exploring visual layout, hierarchy, or interaction ergonomics in a web application.

- **Artifact:** 2 to 4 **genuinely distinct** variations (different structure/interaction models, not minor color tweaks) mounted on one clearly marked throwaway route (following the repo's routing convention without inventing top-level structure).
- **Controls:** Switch variants cleanly via a compact floating switcher bar or URL search param (`?variant=a|b|c`).
- **Data:** Use realistic hardcoded in-memory fixtures (including empty, long-text, and error states) with zero backend/database persistence unless persistence is the exact subject under test.

## 3. Native / CLI / Engine Spike Branch

Use for native/desktop GUIs, game engines, audio/rendering loops, or CLI ergonomics where a browser page cannot answer the question.

- **Artifact:** A minimal runnable target inside the repository's quarantined prototype location (for example, `prototype/`, a build-system example target such as `cargo run --example <proto>`, or a standalone script under `.scratch/prototype/`).
- **Controls:** Expose quick keyboard/CLI triggers to jump directly between states or visual variants, printing or overlaying current state/frame metrics on screen.
- **Guardrail:** Keep prototype code strictly isolated from production modules so repo path-guard invariants (such as disallowing `prototype/` paths on `main`) guarantee the spike can never merge accidentally.
