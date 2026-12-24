# Stack Profile: Python

Reference profile for `saira-verify` and `saira-setup` on Python repositories.

## Context Layers Readiness
- **CodeGraph:** Full support (`.py` Tree-sitter graph + callers/impact).
- **AEL:** Experimental opt-in (Tree-sitter Python pack).
- **`saira-research` local sources:** `pyproject.toml` + lockfile (`uv.lock` / `poetry.lock` / `requirements*.txt`) -> `.venv/lib/*/site-packages/<pkg>/` source and `.pyi` stubs before web docs.

## 4-Tier Sensors

### Inner-Loop
- **Formatter (runs before file-size check):** `ruff format --check .`
- **Structural file-size gate:** `<= 30,000` LF-normalized UTF-8 bytes on production `src/**/*.py` (excluding tests, migrations, generated stubs, `.venv/`).
- **Lint & typecheck:** `ruff check .` and `mypy .` (or `pyright`).
- **Quick tests:** `pytest -q <changed-test>` (never submit a filtered `-k` run as the Hand-Off Sensor).

### Hand-Off
- **Full suite:** `pytest` (record exact `passed / failed / skipped / xfailed` counts).
- **Layer 2 (`Hypothesis`):**
  - Pure properties: `@given(...)` with `@settings(max_examples=200)`.
  - Stateful systems: `hypothesis.stateful.RuleBasedStateMachine`.
  - Replayable seeds: pass `--hypothesis-seed=<seed>` on failures and persist concrete witnesses via `@example(...)`.
- **Layer 3 (`mutmut` diff-scoped):**
  - Run once on the merged integration branch or CI scoped to changed modules (e.g., `mutmut run --paths-to-mutate <changed-files>`), capping Hypothesis examples during mutation runs (`--hypothesis-profile=fast`) so surviving mutants do not multiply runtime.
- **Layer 4 (High core only):** Optional `z3-solver` for policy, scheduling, or financial constraint proofs.

## Gotchas
- Watch for newly added `@pytest.mark.skip` / `pytest.skip()` deltas in the anti-no-op verification ledger.
- On Windows, prefer `python -m pytest` / `uv run pytest` so the active virtualenv interpreter is unambiguous across worktrees.
