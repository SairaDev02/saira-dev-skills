# Specification Contract Templates (`saira-spec`)

Choose the Medium or High template based on task risk. Delete sections that do not apply.

---

## Medium Contract Template (Concise Issue or `.scratch/<slug>/spec.md`)

```markdown
# <Feature / Change Title>

- **Lane:** Medium
- **Risk Tier:** Medium
- **Governing Docs / AEL Entities:** `<links or none>`

## Problem & Solution
<2 to 4 crisp sentences stating observable problem and intended end state.>

## Public Seams & Contracts
```<lang>
// Typed public signatures, schemas, or CLI contracts
```
- **Preconditions:** `<validated inputs / caller invariants>`
- **Postconditions:** `<observable outputs / state transitions / error variants>`

## Non-Goals (Explicit Out of Scope)
- `<Explicit boundary 1>`
- `<Explicit boundary 2>`

## Invariant Traceability Matrix
| ID | Invariant Statement | Target Sensor Layer |
| :--- | :--- | :--- |
| `INV-01` | `<Universal property or contract rule>` | Layer 1 seam / Layer 2 PBT |

## Verification Decisions
- **Inner-Loop / Hand-Off:** `<exact harness.md profiles>`
- **Known Gaps / Residuals:** `<missing repo tools or accepted unverified residuals>`
```

---

## High / Large Contract Template (Versioned Spec Issue or `Part of #<spec>` PR)

```markdown
# <System / Feature Title>

- **Lane:** Large
- **Risk Tier:** High
- **Governing Docs / AEL Entities:** `<.ael/ entity IDs, ADRs, or GLOSSARY terms>`

## Problem & Intended End State
<Observable problem, target behavior, and success criteria.>

## Semi-Formal Contract (Seams, Schemas & State Machine)
```<lang>
// Typed public interfaces, Zod/JSON/OpenAPI schema, or tagged-union states
```
- **State Transitions:** `<StateA --(Event)--> StateB [guard]>`
- **Preconditions:** `<exact input/state preconditions>`
- **Postconditions & Failure Modes:** `<exact return/error/retry semantics>`
- **AEL Updates / Waivers (if `.ael/kcl.mod` exists):** `<new ael.Invariant / ael.Decision / ael.change waivers>`

## Non-Goals (Explicit Out of Scope)
- `<Explicit boundary>`

## Invariant Traceability Matrix
| ID | Property / Invariant Statement | Planned Layer (1-4 / AEL) | Holdout Black-Box Seam |
| :--- | :--- | :--- | :--- |
| `INV-01` | `<Formalizable property>` | Layer 2 DST + Layer 3 diff mutation | `<CLI / E2E script / API>` |

## Accepted Unverified Residuals
- `<Hardware-bound checks (real GPU, audio, physical input) explicitly excluded from automated PASS>`
```
