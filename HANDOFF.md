# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / R2 human usability gate**, not R3. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md). Load further contracts through `docs/INDEX.md` only as needed.

This documentation-only increment follows pushed `5f0d50e` (implementation `3294960`); publication result belongs in the final session report. The pre-existing user language-policy edit in **`AGENTS.md`** remains excluded and unchanged. Keep `.pi/` and global configuration out of scope.

## Current increment and boundary

[R2 acceptance reconciliation](docs/evidence/stage-11-shell-wip/r2-acceptance.md) maps every R2 technical area to retained test/evidence coverage and supplies a focused human checklist. No concrete incomplete technical criterion was identified; **human keyboard/touch usability is still pending, R2 is not accepted**. No code, tests, gameplay, server limits, protocol, persistence, dependencies, renderer or artwork changed. No new runtime TDD cycle was warranted for this documentation-only increment.

The 36-card test individually focuses sources; it does not prove human sequential Tab traversal. CDP touch is not physical-device coverage. No human reviewer/device/session has been confirmed, and no live app/browser/database was started here. Do not substitute automation for human approval or silently create a public debug/fixture interface to stage the large-hand check.

Preserve the implemented fullscreen scene-first shell, physical foreground hand/fan/continuous scroll, mounted client/draft ownership, minimal HUD/on-demand panels, native alternatives and recovery. Approved compositions are layout studies, not final graphical-quality targets. Variant A's existing proof is still unaccepted/unintegrated.

## Verification and qualifications

[Readiness evidence](docs/evidence/stage-11-shell-wip/wait-boundary/README.md) owns the **prior implementation checkpoint's** executed 64/64 combined browser cases, four shell safety cases and repository check (572 Node passes/9 DB skips; 965.61 KB chunk warning). These were **not rerun** for this documentation increment. Preserve failed 700 ms calibration/typecheck and earlier bootstrap/native-discard qualifications. Wire-credit waiting at a captured expiry does not explain all historical delays; native-discard's older version44 stall remains undiagnosed. Do not reopen without contradictory evidence.

Current increment: 63 local link targets exist (anchors not validated); diff check and targeted Prettier check passed after formatting corrections. Focused independent read-only review found no confirmed issues; no child runners or live-environment verification. The reconciliation owns details. No browser, Node behavior tests, full repository check or real-DB suite is newly claimed. R4/R7 mandatory fresh full gates remain pending.

## Exact next step / remaining gates

**Ask the user to participate in or nominate a reviewer for the focused keyboard/touch session in the reconciliation.** Confirm a physical touch device or record its absence and seek a decision before acceptance. Agree a private interactive large-hand setup if real play cannot supply it; existing automated fixtures are not an interactive launcher. Record reviewer, commit/environment, setup, per-row observations and unavailable coverage. Fix only confirmed defects with TDD and independent review.

Do not mark R2 accepted or start R3 until the usability gate is resolved. R3 responsive/composition work, R4 whole-shell/browser/real-DB gates, human composition/visual approval, final-art integration and Stage11 exit remain pending. Do not start Stage11a/12.

Disposable PostgreSQL18 **`penky-shell-test` was stopped at the prior checkpoint**, not removed (loopback55434, DB `penky_shell_test`, fixture credentials/tmpfs). No environment inspection/restart was needed here. Reconfirm safety/configuration through [PostgreSQL operations](docs/postgres.md) before serial mutating runners; do not assume tmpfs data survives restart.
