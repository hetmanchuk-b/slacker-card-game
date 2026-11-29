# Penky — fresh-session handoff

## Objective and Git state

Prepare for the next bounded Stage11 increment: **bottom-pickup motion**, after separate scope/test-seam approval. This handoff task authorizes documentation only; do not start implementation from it.

At preparation, `main` was clean at **`3085b67`**, pushed to `origin/main`, with zero ahead/behind against the tracking ref. No inherited uncommitted work needed preservation. This checkpoint replaces the previous one; use `git log -1` and `git status --short` for its documentation commit/live state. Preserve any newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.6** are complete within their documented acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/public-play motion and actor-only rejected-play settling. Own hand-tray sources remain HTML, not hand meshes. `TableMotion` is the shared consumer, renamed/extended from `DealingMotion`; do not create another motion coordinator.

Fresh movement requires the exact contiguous committed baseline. A played face may explain its fresh public observation even when the card immediately leaves in that action. `GameStream` retains existing validated action-head metadata locally. `GameConnection.playAttempt` holds one own request/head/seat/card handle/original index, without a face, persistence or retry. Return cues require the still-authorized original slot; procedure/pause, uncertainty and unavailable slots get existing text without invented movement. Technical rejection and accepted violation remain distinct.

Ownership, receipts and input never wait for animation. Preserve every-publication native/mesh input cancellation, `CardDrag` cohort/click fencing, bounded pointer-transparent effects, reduced-motion fallback, exact reset/head binding and unavailable-observation suppression. Same-head feedback, acknowledgments, reconnect and recovery must not replay effects. No server rule, wire field, command, persistence format or dependency changed.

## Contracts, approvals and evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md): current scope and remaining exit obligations.
- [Table presentation](docs/table-presentation.md), especially §§5–8 and approved **P1–P6** in §10: motion/privacy/input/reset guarantees, cosmetic tuning latitude and fallback. Do not reopen approved design choices without concrete contradiction.
- [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): disclosure lifetimes remain independent of animation.
- [Browser play/return contract](docs/browser-client.md#play-and-rejected-play-motion--116): current interfaces/lifecycle; consult adjacent dealing/input/reset sections as needed.
- [11.6 acceptance](docs/stage-11-6-acceptance.md): executed checks, independent review, TDD/fixture qualifications and earlier evidence links. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when necessary.

Verification for `3085b67`: `npm run check` passed (**561 Node tests, 9 DB skips**, format/lint/types/both builds); focused browser gate **38/38**; full Chromium HTTPS/PostgreSQL suite **123/123** in 20.4 minutes; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent read-only review found no issues. These are prior executed checks, not rerun for this documentation update. Mutating runners were serial against a task-created isolated tmpfs DB, subsequently removed. Do not assume a DB/server is running. Preserve historical failed-run qualifications in the linked reports; do not repeat completed investigations without regression evidence.

## Blockers, remaining requirements and exact next step

No unresolved 11.6 blocker is recorded. Remaining work includes pickup, stump-opening, penalty/discard motion, final assets and stage-exit/manual acceptance. Artwork is provisional; the approximately 941KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Full matches prove preserved HTML multiplayer, not an all-raycast polished game. Revision1.4 minigame decisions remain Stage11a.

**Next:** obtain bounded bottom-pickup scope/test-seam approval, then inspect fresh manual/automatic `bottom-taken` observations, `TableMotion`, renderer callers and existing tests. Preserve fixed-N/round boundaries, recipient-specific face visibility, exact commit binding, immediate receipts, D002 and rollback/resync cleanup. No count-difference inference, hidden-history reconstruction, new projections or animation-driven commands. Use a confirmed disposable DB and serial mutating runners when verifying. Stop after that approved increment; do not combine other motion types, final assets or Stage11a.
