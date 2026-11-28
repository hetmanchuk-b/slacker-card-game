# Penky — current checkpoint

**Purpose:** replaceable session state, not an implementation journal. Requirements and evidence belong to the linked owners below.

## Status and baseline

Stages1–10 are complete within their approved functional/acceptance scope; Stage10.9 shipped in `d795539`. This documentation increment began at `f1b5004` with a clean working tree. Use `git log -1` and `git status --short` for current publication/worktree state. `.pi/` and global agent configuration are outside scope and must not be inspected or changed.

Stage11.1 now has a **draft presentation specification awaiting user review**. Stage11 production implementation, Stage11a and Stage12 have not started. Current repetition results remain revision1.3; revision1.4 result/minigame requirements are not incidental presentation work.

## Active objective and next action

The user authorized 11.1 documentation only and approved the atmospheric wooden tabletop, fixed shallow-overhead camera and future direct Three.js dependency. Installation, final assets and 11.2 are not authorized.

[Table presentation](docs/table-presentation.md) is the authoritative presentation owner. Its §1 records approved direction/boundaries; §§2–9 are proposals, and §10 lists P1–P6 decisions for user approval. Review those choices next; do not interpret the draft, its numerical examples or documentation publication as design acceptance or permission to implement.

After user review, record only the approved choices and obtain separate authorization for the next small implementation increment. [The roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md) and [documentation index](docs/INDEX.md) route the active contracts. Preserve existing browser command, disclosure, reset, privacy and multiplayer behavior.

## Verification and remaining gates

This increment changes documentation only. No production code, tests, dependencies or final assets were changed; no browser/database/test process was started. Documentation link/diff/scope checks do not establish runtime or visual acceptance. The final task report owns executed documentation checks and commit/push outcome.

There is no known unresolved Stage10 acceptance blocker; [Stage10 acceptance](docs/stage-10-acceptance.md) owns its evidence and qualifications. Stage11 still needs detailed design approval and implementation/acceptance. Stage11a retains its unresolved rules/lifecycle/input/rollback gates; Stage12 retains release/recovery/manual obligations. [Shared completion gates](docs/stages/completion-gates.md) remain applicable; 11.1 does not complete Stage11 or milestone D.

Future real-DB verification requires a confirmed disposable database and serial independent mutating runners. Chromium automation is not native-device, assistive-technology, other-engine or human multiplayer certification. Preserve newly observed unrelated work rather than assuming this checkpoint overrides Git.
