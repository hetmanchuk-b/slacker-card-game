# Penky — current checkpoint

**Purpose:** replaceable session state, not an implementation journal. Requirements and evidence belong to the linked owners below.

## Status and baseline

Stages1–10 are complete within their approved functional/acceptance scope; Stage10.9 shipped in `d795539`. The 11.1 approval-recording task began at `a2984d8` with a clean working tree. Use `git log -1` and `git status --short` for current publication/worktree state. `.pi/` and global agent configuration are outside scope and must not be inspected or changed.

**Stage11.1 is complete:** the user approved the presentation specification and decisions P1–P6 with the recorded adjustments. Stage11 production implementation, Stage11a and Stage12 have not started. Current repetition results remain revision1.3; revision1.4 result/minigame requirements are not incidental presentation work.

## Active objective and next action

The authorized task is to record 11.1 approval and publish documentation, then stop. Dependency installation, final assets and 11.2 implementation are not authorized.

[Table presentation](docs/table-presentation.md) is the authoritative approved presentation owner. §1 defines cosmetic tuning latitude; §10 records P1–P6 approval. Preserve warm oak/navy/classic-card styling and the fixed orthographic camera (18° starting tilt, approximately 15–30° tuning range). Prefer an adaptive overlapping fan with a non-overlapping scroll fallback. The cosmetic pointer-following drag preview may lift/track/highlight/return or disappear, but must cancel immediately at existing publication/reset boundaries and preserve CardDrag semantics, ownership/privacy and exact command counts. Numerical visual parameters are starting points, not frozen contracts; reasonable cosmetic tuning needs no separate approval.

Next: obtain separate authorization for the next small implementation increment; do not reopen settled visual decisions or interpret design approval as permission to start 11.2. [The roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md) and [documentation index](docs/INDEX.md) route the active contracts. Preserve existing browser command, disclosure, reset, privacy and multiplayer behavior.

## Verification and remaining gates

This increment changes documentation only. No production code, tests, dependencies or final assets were changed; no browser/database/test process was started. Documentation link/diff/scope checks do not establish runtime or visual acceptance. The final task report owns executed documentation checks and commit/push outcome.

There is no known unresolved Stage10 acceptance blocker; [Stage10 acceptance](docs/stage-10-acceptance.md) owns its evidence and qualifications. Stage11 still needs implementation authorization and full implementation/acceptance; only its presentation agreement gate is complete. Stage11a retains its unresolved rules/lifecycle/input/rollback gates; Stage12 retains release/recovery/manual obligations. [Shared completion gates](docs/stages/completion-gates.md) remain applicable; 11.1 does not complete Stage11 or milestone D.

Future real-DB verification requires a confirmed disposable database and serial independent mutating runners. Chromium automation is not native-device, assistive-technology, other-engine or human multiplayer certification. Preserve newly observed unrelated work rather than assuming this checkpoint overrides Git.
