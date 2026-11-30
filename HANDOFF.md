# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / R2 gate closure**: diagnose the recurring eight-seat bootstrap that remains Paused. Do not advance to R3 yet. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md).

Implementation checkpoint **`c84ace8`** is committed and pushed to `origin/main`; `main` tracks that upstream. The user explicitly authorized this **WIP checkpoint**, not R2/R4 acceptance or release. The tree was clean before this handoff-only update; no uncommitted application work was present. Preserve any subsequent work and keep `.pi/`/global configuration out of scope.

## Approved scope and implemented progress

The [approved compositions/minimal scope](docs/design/game-shell-mockups/README.md) are layout studies, **not final graphical-quality targets**. Preserve the immersive fullscreen 3D tabletop, physical foreground hand, minimal HUD, stable camera/on-demand panels and native Controls/fallback. [Table presentation/P1–P6](docs/table-presentation.md) and [D002 transient disclosures](docs/open-decisions.md#d002--transient-disclosure-presentation) remain authoritative.

Already implemented; do not rebuild:

- Fullscreen match/recovery shell, separate room presentation and mounted client/draft/retry ownership.
- Authorized hand/fan/continuous scroll, projected native sources, keyboard/focus access and graphics recovery. Hand input reuses `CardDrag`; `TableClick` stays deck/stump-only; `TableMotion` remains the sole coordinator.
- R1 rollback-modal feedback/urgent-response reachability; Respond cancels confirmation without consenting.
- R2a initial camera matrix, fan depth ordering and focus-preserving painted-view input fences.
- R2b foreground-hand occlusion fix, same-count face/order/texture-lifetime coverage, physical-card movement endpoints and real-UI navigation/reset checks.

Preserve viewer-only faces/common opaque backs, stationary peeks/reservations, source-only penalty baselines, immediate receipts/ownership/input and shared cancellation. No rules/backend/protocol/persistence/dependency change was made.

## Verification and blocker

[R2b evidence](docs/evidence/stage-11-shell-wip/r2b/README.md) owns commands, raw logs, intermediate failures and review limits; [R2a/R1 evidence](docs/evidence/stage-11-shell-wip/README.md) retains earlier qualifications.

- Repository check: **572 passed,9 DB skips**; format/lint/types/both builds passed. Chunk warning965.61KB remains. No dedicated destructive PostgreSQL suite ran.
- Combined table browser gate: **57 passed/1 failed**. All35 movement cases and hand/input/resource/fallback cases passed. Eight-seat presentation failed **during bootstrap**, expecting Running but receiving Paused, before projected scenario installation. Unchanged focused rerun **1 passed**; this does not make the58-case batch clean.
- Four shell safety cases **4 passed**.
- Focused independent R2b review: **no confirmed findings**; not whole-shell review. Earlier review’s focus-loss finding was fixed and tested.

Cause of the recurring bootstrap failure is **unknown**, not established as environmental or harmless. [Retained context](docs/evidence/stage-11-shell-wip/r2b/eight-bootstrap-context.md) is not sufficient to infer the cause after cleanup.

## Exact next step and remaining gates

Inspect `tests/browser/dealing-helpers.ts`’s Running check after all8 initial resyncs, called by the eight-seat case in `table-presentation.spec.ts`. Run that focused path with one worker. Capture **before cleanup**, per page, only authorized connection/presence/status/head and relevant delivery/reset/rejection metadata—never credentials, raw authority or private faces. Identify which path remains paused and why.

Do not repeat the58-case run merely to rediscover this assertion, increase timeouts, weaken Running or substitute trusted bootstrap. Do not reopen completed history/camera/fan/focus/foreground investigations without new evidence. Stop for approval if the confirmed fix requires significant architecture/public-contract changes.

R2 closure, R3 responsive/accessibility/composition work, R4 whole-shell review/browser/real-DB gates and human acceptance remain pending. [Variant A proof](docs/design/variant-a/REVIEW.md) is selected but unaccepted/unintegrated; no final assets or Stage11a/12 work. The [foreground capture](docs/evidence/stage-11-shell-wip/r2b/foreground-hand-replacement.png) is synthetic projected evidence, not visual acceptance.

Disposable PostgreSQL18 container **`penky-shell-test` is stopped**, not removed (loopback55434, DB `penky_shell_test`). Reconfirm disposal safety/configuration via [PostgreSQL operations](docs/postgres.md) before serial mutating runners; fixtures migrate explicitly. Do not assume tmpfs data survives restart. No task app/test/dev runner was retained. Stop after the next bounded increment.
