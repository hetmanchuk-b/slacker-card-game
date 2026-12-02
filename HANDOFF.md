# Penky — fresh-session handoff

## Objective and Git

Deliver the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

Started at clean `016956c`, tracking `origin/main`. Latest bounded implementation: **VF02 observing-gap status correction**; publication is recorded in Git history. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Latest verified increment

Human feedback: **the full-table flash is gone**, but the brief top-left Current game unavailable panel still looks like flicker. [Gap-status evidence](docs/evidence/stage-11-shell-wip/gap-status/README.md) owns TDD logs, six actual-browser captures, commands, review and qualifications.

- `GameConnectionView.tsx` derives Updating game only for an assigned, observing connection with no current view. A passive HUD span replaces the false recovery overlay/Connect game action during this gap. No live-region spam, timer/debounce, old-view cache, automatic retry or receipt delay.
- Genuine unavailable connection states still show recovery controls. An assigned baseline with null game state keeps its separate explanation, not Updating game. Renderer, stream, privacy, input/card/motion clearing and reset behavior are unchanged.
- Observable real held-draw red preceded implementation. **19 focused Chromium cases passed**, including all six real draw/play desktop/narrow/synthetic-hidden continuity cases, actual disconnect recovery, real reconnect/exact retry/expired auth/receipt/Origin and assigned-null rollback checks, selected shell/accessibility fixtures. Original canvas/wood/own-face clearing assertions remain.
- Fresh `npm run check` passed format/lint/types, **572 Node passes/9 explicit DB skips**, both builds.967.14KB chunk warning remains. Independent source/log review found no issues; read-only, no independent runners/provenance verification.

Final human recheck remains necessary; no universal flicker or whole-shell acceptance claimed. The preceding [table-continuity evidence](docs/evidence/stage-11-shell-wip/table-continuity/README.md) retains its reviewed hidden-return privacy fix, interrupted60-reported-pass run, completed64-case pass before final correction and final30-case gate afterward. This19-case follow-up does not upgrade those boundaries. No full motion/browser/bootstrap/destructive standalone DB gate, completed match/successor, deployment or manual multiplayer session was run here; R4/R7/12 remain due.

## Next approved increment / queued requests

**Next: integrate the existing36 Variant A face SVGs only**, leaving backs/wood unchanged. Explicit face-proof acceptance and bounded integration approval are recorded in [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary), `docs/design/variant-a/ASSET-MANIFEST.md` and `REVIEW.md`; do not regenerate approved artwork. Use existing authorized texture/material seams with rendered design/privacy/failure/reset/resource TDD and focused review.

Separate approved increments remain queued:

- **Exclude Chat from the player-facing MVP.** Preserve existing implementation/tests/storage/privacy guarantees; do not silently delete backend capability or coverage.
- **Penalty presentation/input:** slight background dimming, contribution prompt and eligible donor's own-hand click submitting the existing penalty response instead of ordinary play. Preserve refusal, last-card/closed-stump restrictions, deadlines, reservations until server completion, privacy and all rules. No automatic donation/new mechanics.

Stop after this increment's verification/review/publication; do not start all requests together. Obtain a human flicker recheck. Wood/coherence/room/comfortable interaction and integrated visual acceptance remain open; back/wood integration is not approved. Reuse retained [room-shell](docs/evidence/stage-11-shell-wip/room-shell/README.md) and [R3b](docs/evidence/stage-11-shell-wip/r3b-review/README.md) evidence with original failed-run/fixture qualifications. Do not reopen completed renderer/bootstrap/hand investigations absent concrete contrary evidence.

Keep guest auth and revision1.3 results; preserve privacy/rules/replay/durability/recovery. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred. Critical release deployment/manual multiplayer gates are not waived; no stage advances automatically.

## Environment

Node26.13.1/npm12.2.2. Reconfirmed disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, fixture-only credentials, actual image/env/port/storage/readiness/identity before serial browser runners. Inherited Docker volume plus `//var/lib/postgresql` tmpfs declaration persists: **stopping does not prove data erasure**. Explicit stop succeeded after verification; status `Exited (0)`. Reconfirm [disposal safety](docs/postgres.md) before any future runner. Development remains loopback-only.
