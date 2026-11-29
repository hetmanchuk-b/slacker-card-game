# Penky — fresh-session handoff

## Current objective and Git state

Bounded **Stage11.6: play/rejected-play presentation** is implemented, verified and independently reviewed. Stop here; separately scope/authorize the next bottom-pickup motion increment. At task start `main` was clean at `6528b6c`. Use `git log -1` / `git status --short` for this increment's publication/live state; preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Implemented boundary

Stages1–10 and bounded increments11.1–11.6 are complete within their documented acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The existing `DealingMotion` consumer is renamed/extended as `TableMotion`, retaining one shared bounded lifecycle for draw/public play/local return. Fresh plays animate only after their exact contiguous committed baseline; an already-discarded card may still explain its fresh public observation. Public/own source zones, current geometry and provisional face text are used, not inferred hidden origins or future discard paths. Baseline ownership, receipts and input never wait for motion.

`GameStream` now retains existing validated action-head metadata on played-card/violation feedback. `GameConnection.playAttempt` captures one own request/route/head/seat/card handle/original index, without a face, retry or persistence. Technical rejection can settle only the still-authorized own card at the unchanged head/index; a matching accepted violation requires its exact committed baseline. Procedure/pause, uncertainty and removed/reordered/unpainted/offscreen slots get existing text without invented return. Violation and technical-rejection feedback stay distinct.

The renderer retains bounded pointer-transparent DOM transforms and on-demand GPU geometry. Same-head feedback/acks, state-only reconnect/head jumps and retained observations cannot replay motion. Known unavailable observations are skipped; retiring-table callbacks are baseline-bound. Reset/rollback/epoch, suspension, disconnect/uncertainty, hidden state, resize, graphics loss, preference changes and teardown clear stale work. Reduced motion omits travel/settling. Keep every-publication native/mesh input cancellation separate from matching explanatory motion; do not fork `CardDrag` contact/click fencing.

No server rule, wire field, command, persistence format or dependency changed. Own hand-tray sources remain HTML, not hand meshes. Pickup, stump-opening, penalty/discard motion and final assets remain incomplete.

## Contracts and evidence to load

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md).
- [Table presentation](docs/table-presentation.md), especially §§5–8: approved motion/input, face lifetimes, cosmetic latitude, privacy/reset and fallback guarantees.
- [Browser play/return contract](docs/browser-client.md#play-and-rejected-play-motion--116), plus the shared dealing/input/reset sections for affected callers.
- [11.6 acceptance](docs/stage-11-6-acceptance.md): actual gates/review, TDD/fixture qualifications, real-versus-projected evidence and remaining limits; links earlier evidence. Use [docs/INDEX.md](docs/INDEX.md) only for additional owners needed by the next task.

## Verification and remaining limits

Final `npm run check`: **561 Node tests passed, 9 DB skips**, format/lint/types/both builds passed. Focused input/dealing/play/table/resource browser gate: **38/38 passed**. Final full Chromium HTTPS/PostgreSQL browser suite: **123/123 passed** in20.4min without an outer timeout. Final dedicated PostgreSQL: **219 passed, 2 optional capacity skips**. Independent read-only review found no issues; final parent gates passed. Do not reopen completed investigations without concrete regression evidence.

Mutating runners were serial against a task-created isolated tmpfs DB, with zero other sessions at cleanup; the container is removed. Do not assume a DB/server is running. Earlier reports retain their historical failed-run qualifications; clean current gates do not rewrite them.

Artwork remains provisional; the approximately941KB client-chunk warning remains. Agent-inspected midpoint screenshots cover4-seat desktop and8-seat360px portrait, not human visual/keyboard/assistive-technology/native-touch/other-engine acceptance. Full matches verify preserved HTML multiplayer, not an all-raycast polished Three.js game. Stage11 exit/manual gates remain incomplete; revision1.4 minigame decisions remain Stage11a.

## Exact next step

Separately scope/authorize bounded bottom-pickup motion. Inspect existing fresh manual/automatic `bottom-taken` observations, renderer/controller callers and tests first. Preserve fixed-N/round boundaries, authorized face visibility toward each recipient, exact commit binding, immediate receipts, D002 lifetimes, no count-difference inference/hidden history reconstruction, no new projections or animation-driven commands, and reset/rollback/resync cleanup. Do not combine stump-opening, penalty/discard/final assets or Stage11a into that increment without explicit scope approval.
