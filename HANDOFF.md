# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / R2 acceptance closure**, not R3. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md). Load further contracts through `docs/INDEX.md` only as needed.

**Implementation checkpoint `3294960` is committed and pushed to `origin/main`; `main` tracks that upstream.** Before this handoff refresh, HEAD and upstream were synchronized. The only pre-existing uncommitted change is the user's English-language policy in **`AGENTS.md`**: preserve it unchanged and do not include it in this checkpoint. Keep `.pi/` and global configuration out of scope. Roadmap/stage status already reflects the clean technical gate; no further status change is warranted here.

## Approved scope / implemented progress

Preserve the existing fullscreen scene-first shell, physical foreground hand/fan/continuous scroll, mounted client/draft ownership, minimal HUD/on-demand panels, native alternatives, graphics recovery and reviewed R1/R2 input/motion corrections. Do not rebuild completed foundations.

The [approved compositions](docs/design/game-shell-mockups/README.md) are **layout studies, not final graphical-quality targets**. [Table presentation/P1–P6](docs/table-presentation.md) and [D002 transient disclosures](docs/open-decisions.md#d002--transient-disclosure-presentation) remain authoritative. No final artwork integration, rules, server limits, protocol, persistence, dependency or renderer change was authorized by this increment.

The latest correction is **test-bootstrap sequencing**: after each required socket-replacing resync, `tests/browser/dealing-helpers.ts` waits for the new seat's Running baseline and matching version/Running on existing viewers before starting the next resync. Every original action/resync and final Running assertion remains. The real eight-seat `bootstrap-readiness.spec.ts` verifies bounded receipt latency, two resyncs per seat, one start and no gameplay moves. Original helper fails; corrected helper passes. No sleeps, retries, timeout/quota increase or trusted bootstrap substitution was introduced.

## Verification and qualifications

[Readiness evidence](docs/evidence/stage-11-shell-wip/wait-boundary/README.md) owns captures, exact commands, failed 700 ms calibration/typecheck, red→green results and review limits:

- **64/64 combined browser cases passed:** 58 table, 5 diagnostics, 1 new readiness regression; all eight-seat paths included.
- Four shell safety cases passed. `npm run check` passed format/lint/types/both builds, **572 Node tests with 9 explicit DB skips**. The 965.61 KB chunk warning remains.
- Independent implementation and final evidence reviews found **no confirmed issues**; read-only reviews, no child runners/live-environment verification. All temporary probes were removed.

Captured publication expiry occurred while waiting for wire credit; this does not explain every historical delay or certify unrestricted capacity. The prior native-discard version 44 stall remains undiagnosed; its strengthened per-attempt outgoing check remains and the case passes the current clean gate. Preserve failed-run qualifications. Reinvestigate only on new contradictory evidence, not another bare successful-repeat loop.

## Exact next step / remaining gates

**Read the R2 packet and reconcile its remaining acceptance checklist with the current evidence. Then arrange/document the required focused keyboard/touch usability spot-check**: physical-hand access/focus/scrolling, projected deck/stump sources and native fallback. Distinguish automated Chromium/synthetic fixtures from human interaction and native-device coverage. Request human participation if needed; do not treat automated passes as human approval.

Do not mark R2 accepted or start R3 until that reconciliation is complete. R3 responsive/composition work, R4 whole-shell/browser/real-DB gates and human acceptance remain pending. [Variant A proof](docs/design/variant-a/REVIEW.md) remains unaccepted/unintegrated; no final assets, Stage11a/12 or Stage11 exit. Stop after the next bounded increment; seek approval before significant architecture/public-contract changes.

Disposable PostgreSQL 18 **`penky-shell-test` is stopped**, not removed (loopback 55434, DB `penky_shell_test`, fixture credentials/tmpfs). Reconfirm safety/configuration via [PostgreSQL operations](docs/postgres.md) before serial mutating runners; fixtures migrate explicitly. No task app/dev/test runner remains. Do not assume tmpfs data survives restart.
