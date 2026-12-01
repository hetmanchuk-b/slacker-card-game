# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / R2 bootstrap diagnosis**, not R3. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md).

The inherited functional shell/R1/R2 application checkpoint is **`c84ace8`**, pushed to `origin/main`; `66adc70` is its handoff refresh. This increment adds **test-only diagnostic capture**, not a production fix or R2 acceptance. Publication status is recorded in the final report. Preserve subsequent work and keep `.pi/`/global configuration out of scope.

## Scope preserved

Do not rebuild the existing fullscreen scene-first shell, physical hand/fan/continuous scroll, mounted client/draft ownership, minimal HUD/panels, native alternatives, graphics recovery or reviewed R1/R2 input/motion/foreground corrections. Approved compositions are layout studies, not final graphical targets. [R2b evidence](docs/evidence/stage-11-shell-wip/r2b/README.md) owns implemented behavior and prior qualifications; [table presentation](docs/table-presentation.md) and D002 remain authoritative. No rules/backend/protocol/persistence/dependency/rendering changes here.

## Current diagnostic checkpoint

[Bootstrap evidence](docs/evidence/stage-11-shell-wip/bootstrap/README.md) owns exact commands, failed launches/red tests, passing runs and review qualifications.

- Resync game replaces the socket. Seven post-start reconnects can legitimately produce transient Paused states; this **does not explain the recurring persistent failure**. Independent read-only inspection found no confirmed host-presence or same-head client defect.
- `tests/browser/dealing-helpers.ts` now writes and attaches **`bootstrap-metadata.json` before context cleanup on failure**. `bootstrap-diagnostics.ts` keeps bounded public lifecycle/head/presence metadata, socket ordinals/event order and allowlisted errors/start results. No raw frames, credentials, receipt nonces, request identities, cards/private observations or authority are archived. Assertions, limits and bootstrap actions are unchanged.
- Focused eight-seat diagnostics1+5+10 passed; presentation9 passed. No reproduction; no inferred environmental cause. Combined diagnostic/presentation14 passed before the file-backed attachment correction; final diagnostic5 passed after that correction. Intentional early-failure and deliberate disconnect tests prove capture mechanics, **not reproduction of the intermittent defect**.
- Final `npm run check`:572 passed,9 DB skips; format/lint/types/both builds passed. Chunk warning965.61KB unchanged. No dedicated destructive PostgreSQL suite or full58-case rerun. The inherited57/58 gate is **still not clean**.
- Focused independent implementation review: **no confirmed findings**; read-only inspection of the diagnostic delta/tests/retained evidence, no child runners or independent reproduction. No whole-shell review or human acceptance claim.

## Exact next step / approval boundary

Use the new recorder on the next failing eight-seat bootstrap path. Copy its `test-results/.../bootstrap-metadata.json` (or attached copy) outside disposable test output **before another runner clears it**. Compare per-page latest authorized server presence/paused/head/delivery with UI status and socket/resync ordering; distinguish actual absence, missing delivery and client installation. Do not repeat successful focused loops, raise timeouts, weaken Running, substitute trusted bootstrap or change production behavior based on hypotheses. Stop for approval if the confirmed fix needs significant architecture/public-contract changes.

R2 closure, R3 responsive/accessibility/composition, R4 whole-shell/browser/real-DB gates and human acceptance remain pending. Variant A proof remains selected but unaccepted/unintegrated. No final assets or Stage11a/12 work. Stop after the next bounded increment.

Disposable PostgreSQL18 container **`penky-shell-test` is stopped**, not removed; task-created/reconfirmed (loopback55434, DB `penky_shell_test`, fixture credentials/tmpfs). Reconfirm state and safety via [PostgreSQL operations](docs/postgres.md) before serial mutating runners; fixtures migrate explicitly. No task app/dev/test runner remains. No shared/valuable DB used; do not assume tmpfs data survives restart.
