# Stack Profile: Go

Reference profile for `saira-verify` and `saira-setup` on Go modules and services.

## Context Layers Readiness
- **CodeGraph:** Full support (`.go` Tree-sitter graph + callers/impact).
- **AEL:** Experimental opt-in (Tree-sitter Go pack).
- **`saira-research` local sources:** `go.mod` -> `go doc <pkg.Symbol>` and `$GOMODCACHE` source before `pkg.go.dev`.

## 4-Tier Sensors

### Inner-Loop
- **Formatter (runs before file-size check):** `gofmt -l .` (must return empty output).
- **Structural file-size gate:** `<= 30,000` LF-normalized UTF-8 bytes on production `**/*.go` (excluding `vendor/`, `*_test.go` if repo policy exempts tests, `*.pb.go`, `*_gen.go`, `mock_*.go`).
- **Lint & vet:** `go vet ./...` and `golangci-lint run`.
- **Quick tests:** `go test ./<changed-pkg>/...`

### Hand-Off
- **Full suite with race detector:** `go test -race ./...` (use `-count=1` to bypass cached test results when verifying a fresh fix; note CGO requirement for `-race` on Windows).
- **Layer 2 (`rapid` & seeded DST):**
  - Pure & state-machine properties: `pgregory.net/rapid` (`rapid.Check`, `rapid.StateMachine`) with `-rapid.seed=<seed>` logged on failure.
  - Concurrency / retries / network logic: inject deterministic clock and fault interfaces on a seeded tick loop (plus Go's `testing/synctest` where supported by the Go toolchain).
- **Layer 3 (`gremlins` diff-scoped, integration branch / CI only):**
  - Never run in the inner loop or concurrently across parallel worktrees.
  - *Medium:* Optional or CI-only on pure domain packages.
  - *High:* Required once on the merged integration branch or CI: `gremlins unleash --diff=origin/main ./<pkg>` (scoping to pure business logic packages).
- **Layer 4 (High core only):** Selective `TLA+` for distributed consensus, locking, or retry protocols.

## Gotchas
- Watch for newly added `t.Skip(...)` calls in the anti-no-op verification ledger.
- Always pass `-count=1` on Hand-Off test runs when verifying flaky or environment-sensitive code so Go's test cache cannot mask a regression.
