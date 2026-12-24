---
name: saira-grill
description: Assumption-first frontier grilling and domain invariant discovery. Use when requirements have material ambiguity, when stress-testing a plan or architecture, or when recording shared domain terms and invariants.
---

Resolve ambiguities as a design tree before writing code, grounding every round in verified repository facts.

## 1. Detect Operating Mode

- **Automatic model invocation (ambiguous user request):** Stay **strictly read-only** (edit zero files, including `GLOSSARY.md`, `docs/adr/`, and `.ael/`). Ask **at most 1 focused clarifying round** covering only decisions that materially change the outcome. Escalate to a full multi-round grill or doc update only if the user asks.
- **Explicit user invocation:** Run the full frontier-tree interview below and update domain docs or `.ael/` only after the user confirms shared understanding.

## 2. Inspect Repository First (Facts Are Your Job)

Before asking the user anything you can verify locally, inspect the codebase (dispatching a fresh read-only subagent on non-trivial repos):

- Check `docs/agents/harness.md` for existing Guides (`GLOSSARY.md`, `docs/adr/`, `.ael/kcl.mod`, `CodeGraph`).
- Prefer `codegraph_explore` MCP or `codegraph` CLI when configured to trace existing modules and call paths cleanly; fall back to standard search otherwise.
- When `.ael/kcl.mod` exists, read active `.ael/` decisions, invariants, and `rejected_alternatives` first so you never re-propose rejected designs.
- Surface contradictions, hidden edge cases, and implicit assumptions from the real code.

## 3. Work the Design Tree in Frontier Rounds

Map open decisions as a dependency tree. The **frontier** is every decision whose prerequisites are settled.

1. Ask the entire current frontier in one batch (up to 4 independent decisions per batch).
2. Use the host's structured multiple-choice question tool when available; otherwise present numbered choices in conversation.
3. Put your **recommended option first** (marked `(Recommended)`), grounded in the repo facts you inspected.
4. Wait for the user's answers, recompute the newly unblocked frontier, and repeat until the frontier is empty (or stop after Round 1 in automatic mode).

## 4. Record Invariants and Domain Memory (Explicit Mode Only)

After the user confirms shared understanding, summarize the settled decisions and explicit domain invariants (`INV-*` candidates). Only persist documentation when shared terminology or non-obvious decisions warrant it, and ask before editing:

- **When `.ael/kcl.mod` is active:** Record architectural decisions (`ael.Decision` + `rejected_alternatives`) and invariants (`ael.Invariant`) in `.ael/`; keep `GLOSSARY.md` strictly for shared domain vocabulary (never duplicate active `.ael/` decisions in `docs/adr/`).
- **Markdown baseline:** Update `GLOSSARY.md` only for terms that need a shared definition (guarding diffs against implementation-note drift) and record non-obvious architectural decisions in `docs/adr/`.

Stop after confirming shared understanding. Authorization for grilling does not authorize writing a spec or production code.
