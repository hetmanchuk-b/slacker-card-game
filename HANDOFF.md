# Penky — fresh-session handoff

## Current boundary and Git

**R2b's bounded hand/motion corrections are implemented, verified within the evidence below and independently reviewed; stop here. R2's combined gate is not clean. Next: diagnose the recurring eight-seat bootstrap Paused failure before advancing to R3.** The user explicitly requested **commit and push of this WIP checkpoint**, overriding the earlier hold on Git publication only. Previous published base: **`a7802f2`**; `main` tracks `origin/main` (use Git log for the checkpoint ID). This checkpoint is **not R2/R4 acceptance or a release**: the combined test failure, incomplete whole-shell review and remaining human/real-DB gates are preserved below. Preserve all checkpoint work.

The user approved [compositions/minimal scope](docs/design/game-shell-mockups/README.md) **as layout studies, not final graphical-quality targets**, and authorized provisional implementation. Target: immersive fullscreen **3D tabletop**, physical foreground hand, minimal HUD, stable camera/on-demand panels, natural wood/classic cards/navy backs/warm light—not a webpage widget or flat SVG replica. Final-asset integration, human visual acceptance, Stage11 exit and Stage11a/12 remain gated. [Stage11 packets](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) own requirements/order; no R2 requirement is waived.

## Implemented — preserve, do not rebuild

- Inherited fullscreen assigned-match/recovery shell, separate room presentation, mounted client/draft/retry ownership, compact HUD/on-demand panels and HTML fallback/recovery.
- Authorized scene hand/fan/continuous scroll, projected native sources/focus, explicit Controls. `TableClick` remains deck/stump-only; hand input reuses `CardDrag`; `TableMotion` remains the sole motion coordinator, unchanged.
- Provisional35° camera/procedural wood/rim/card thickness/contact shadows, **not accepted final quality**. Preserve the bevel cap behind the face plane.
- R1: one current feedback/urgent-response surface enters native rollback confirmation; Respond cancels it before Procedures, never consents. No disclosure cache/lifetime change.
- R2a: camera matrix initialized before first hand unprojection; fan face depth follows native stacking; current-painted-view/size dispatch fence. Paint-only `aria-disabled` preserves focus with the existing command guard; genuine gameplay disabling remains native.
- **R2b:** own hand unprojects on a camera-local foreground depth plane, ahead of the whole tilted tabletop while retaining its screen coordinates/size. Previously the tabletop occluded most faces despite correct native targets/texture updates. New same-count face/order/resource test exposed and verifies this correction.

Preserve D002, viewer-only faces/common opaque hidden backs, stationary peeks/reservations, source-only penalty baselines, immediate receipts/ownership/input and shared reset/cancellation. No rules/backend/protocol/persistence/dependency change.

## Current verification and review

[R2b evidence](docs/evidence/stage-11-shell-wip/r2b/README.md) owns commands/raw logs, failures and review limits. [R2a](docs/evidence/stage-11-shell-wip/r2a/README.md)/[R1](docs/evidence/stage-11-shell-wip/README.md#r1-correction--current-bounded-evidence) retain their qualified histories; do not repeat completed diagnoses.

- TDD: same-count replacement test failed identical rendered-image comparison while DOM/texture counters changed. Capture inspection established foreground occlusion; the depth fix passes. Test covers replacement/reorder image changes, obsolete texture deletion/stable live texture count,250ms idle without redraw/allocation, held-input/trailing-click cancellation, no state-only motion, exact current opaque command and other-viewer exclusion.
- Added physical-card-region endpoint checks for local dealing/play/pickup/opening/recipient+donor transfer. Existing original-slot rejection, old-bottom/group/discard/reset/privacy checks remain. Old stump sources now compare actual pre-action center/size within1px, including narrow safe scaling, instead of an obsolete world-unit ratio.
- Six motion suites migrated from hidden native/connection/procedure calls to real Room/Controls/Procedures/keyboard actions. Real discard decisions inspect authorized hand/ordered table through Controls before graphical attempts. Offscreen dealing is an explicit CSS-layout/IntersectionObserver fixture because fixed scenes cannot document-scroll offscreen. Opening Room itself cancels held work; Room→Resync does not isolate a continuously held gesture.
- **Final `tests/browser/table-*.spec.ts --workers=1 --max-failures=3`:57 passed/1 failed (11.1min).** All35 movement cases, hand/input and resource/fallback checks pass. Failure: `table-presentation.spec.ts` eight-seat **bootstrap** expects Running, receives Paused, before projected scenario installation. The unchanged focused rerun **1 passed**. This is **not a clean58-case batch** and not established as harmless/environmental; the same bootstrap symptom occurred in R2a and an intermediate R2b run.
- Four current shell safety cases **4 passed**: stable shell/panels, pointer/D002,35-card focus/scroll/fallback, bevel/navy pixel regression.
- `npm run typecheck` passed. Final `npm run check`: **572 passed/9 DB skips**, formatting/lint/types/both builds;965.61KB chunk warning retained. `git diff --check` passes. No dedicated destructive `test:postgres` run; R4/R7 gates remain.
- Independent read-only review of R2b depth, state-only fixture, resource test, endpoint assertions and UI migrations: **no confirmed findings**. No child runners or whole inherited-shell acceptance. Intermediate failed batches/typecheck/test-helper assumptions remain qualified in evidence, not counted as passes.

No full functional browser matrix, clean R2 gate, whole-shell review, final graphical/human/native-device/AT/other-engine acceptance. Chromium CDP touch and projected checkpoints are not physical-device or persisted gameplay certification. Do not mark R2/Stage11 complete or advance to R3 automatically.

## Exact next action — localized bootstrap gate

The assertion is already localized: `tests/browser/dealing-helpers.ts`'s Running check after all8 initial resyncs, called by `table-presentation.spec.ts`'s eight-seat case. **Diagnose before cleanup**: capture only authorized connection/presence/status/head and relevant request/delivery/reset/rejection metadata for each page at failure, not credentials, raw authority or private faces. Determine which connection/baseline/presence path remains paused and why; do not infer rate/receipt/host/renderer cause from cleanup snapshots.

Use the focused eight-seat bootstrap path; do not rerun58 cases merely to rediscover the same assertion, raise timeouts, weaken Running, replace real bootstrap with a trusted fixture or alter production resource/security limits without evidence/approval. Separate a test assumption from a product defect. Stop for approval if the confirmed fix needs significant architecture/public-contract changes. R1 frozen-clock history and R2a camera/fan/focus/R2b foreground-depth diagnoses are complete absent new regression evidence.

## Files, visuals and environment

Inherited source: `src/client/{App,DealingView,GameConnectionView,PenaltyView,PlayView,RollbackView,TablePresentation}.tsx`, `style.css`, `table-scene.ts`; new `GameFeedback.tsx`, `GamePanels.tsx`. **R2b production delta is only hand depth in `table-scene.ts`.**

R2b tests: same-count case in `table-hand.spec.ts`; state-only `replaceState` in `play-fixture.ts`; real Room helper in `dealing-helpers.ts`; new **`table-motion-helpers.ts`**; affected `table-{dealing,play,pickup,stump,transfer,discard}.spec.ts`. Other inherited tests include `rollback-fixture.ts`, `table-{click,drag,presentation,resources}.spec.ts` and new `game-shell.spec.ts`. Check live Git status; preserve all earlier test/docs work and keep `.pi/`/global config out of scope.

Owning stage/roadmap/presentation/coverage and evidence docs updated. [Foreground hand capture](docs/evidence/stage-11-shell-wip/r2b/foreground-hand-replacement.png) is a durably retained actual canvas of an explicitly synthetic projected checkpoint, not a real UI-completed match or visual acceptance. [R1 captures](docs/evidence/stage-11-shell-wip/r1-captures/) remain historical/pre-fix. R3b still owes durable current ordinary-play/large-hand/viewport composition captures and human review; do not treat this proof or mockups as substitutes.

Task-created disposable PostgreSQL18 **`penky-shell-test` is stopped**, not removed (loopback55434, DB `penky_shell_test`, local test-only password `penky-shell-local`). Disposal reconfirmed before serial runners; fixtures migrated explicitly. Do not assume configured tmpfs data survives restart; reconfirm before mutating runners. Process check found no remaining task app/test/dev runner, only Pi/browser-tool infrastructure. Docker Desktop may remain running.

Stages1–10 and scoped11.1–11.10 retain [11.10 acceptance](docs/stage-11-10-acceptance.md), not fresh passes here. Variant A [proof](docs/design/variant-a/REVIEW.md)/[manifest](docs/design/variant-a/ASSET-MANIFEST.md) remain selected but unaccepted/unintegrated. Stop after the next bounded increment; no automatic Stage11a/12.
