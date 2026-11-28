# Penky — current checkpoint

**Purpose:** replaceable session state, not an implementation journal. Current requirements and evidence belong to the linked owners below; replace obsolete checkpoint text instead of accumulating experiments here.

## Status and baseline

Stages1–10 are complete within the approved functional/acceptance scope. Stage10.9 implementation and acceptance shipped in **`d795539`**; the latest baseline before this documentation migration is **`9de7104`**. Use `git log -1` for the documentation commit and `git status --short` for live working-tree state. There was **no inherited uncommitted work** at task start; this migration changes documentation only. Concurrent `.pi/` edits later appeared in Git metadata: do not inspect, stage or overwrite them; preserve them outside this commit.

Stage11, Stage11a and Stage12 have not started. The functional React browser game, server-owned rules/history and constrained bots are implemented. Current repetition results still follow revision1.3; revision1.4 outcome/minigame requirements remain approved-but-unimplemented and decision-gated. Do not treat them as already shipped.

## Active objective and next action

The authorized objective is documentation/context reorganization before Stage11, not gameplay development. The new roadmap/routes separate active requirements from completed-stage histories. After migration verification/publication, **stop before Stage11 implementation**.

For a fresh Stage11 task, first identify the user-approved scope, inspect current Git status, then read [the roadmap](IMPLEMENTATION_PLAN.md), [Stage11's unchanged specification](docs/stages/stage-11.md) and the relevant entries in [docs/INDEX.md](docs/INDEX.md). Propose one small dependency-ready presentation increment and agree visual/interaction details before assets or implementation. Consult the current browser input/reset/privacy contracts before proposing new interactions; preserve the working multiplayer flows. Do not implement the minigame as incidental Three.js work.

## Blockers and remaining gates

There is no known unresolved Stage10 acceptance blocker. Its executed checks, failed-run diagnoses and operational limits are owned by [Stage10 acceptance](docs/stage-10-acceptance.md), not repeated here. Those checks were executed for `d795539`; documentation validation is not a new runtime/browser/database pass.

Stage11 still requires scope/visual approval. Stage11a additionally retains the unresolved rules§16.5 questions and its detailed lifecycle/input/rollback gates. Stage12 retains release, adversarial, recovery and manual-playtest obligations. Automated Chromium is not native/manual/other-engine certification; optional fleet/long-game soak is not a reason to reopen completed Stage10 work without regression evidence.

## Relevant owners and constraints

- [AGENTS.md](AGENTS.md): progressive context loading, execution/delegation and correctness invariants.
- [docs/architecture.md](docs/architecture.md): current module boundaries; follow only relevant specialized-contract links.
- [Decision register](docs/open-decisions.md) and [capture ADR](docs/transport-capture-adr.md): approved decisions; do not reopen settled investigations or retune quotas speculatively.
- [Future specifications](docs/INDEX.md#stage-specifications) and [shared completion gates](docs/stages/completion-gates.md): exact remaining requirements.
- [Archive router](docs/archive/README.md): historical evidence only, never active “next step” instructions.

No code/tests/dependencies/global agent configuration were authorized to change in this migration. **`.pi/` is explicitly out of scope and must not be inspected or reorganized.** No database or test process was started for documentation work. Future fault-injection tests require a confirmed disposable DB and serial independent runners. Preserve any newly observed work rather than assuming this checkpoint overrides Git.
