# Penky — fresh-session handoff

## Objective and Git state

Stage11.7 **bottom-pickup motion** is verified and ready for publication with this checkpoint. The user separately approved its bounded scope and existing observation/motion, `GameConnection` and Playwright test seams. Stop after this increment; the next slice requires separate scope/test-seam approval.

Work began from clean `main` at `22fbec4`, synchronized with `origin/main`, without inherited edits. Use `git log -1` and `git status -sb` for the implementation commit/live push state. Preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.7** are complete within their acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/public-play/bottom-pickup motion and actor-only rejected-play settling. Own hand-tray sources remain HTML. `TableMotion` is the shared consumer; do not create another coordinator or replay queue.

Fresh motion requires the exact contiguous committed baseline. Manual/automatic `bottom-taken` observations retain existing validated action-head metadata locally. One bounded atomic group preserves a play plus multiple automatic pickups, or manual pickup plus automatic followers. Prior public table size and ordered explicit observations locate the old bottom source; counts never establish movement. Only the recipient's pickup overlay has a face; others get the common back throughout travel. Fresh public HTML feedback remains independent. No hidden-history reconstruction, new projection, server rule, wire field, command, persistence format or dependency changed.

Ownership, fixed-N/round boundaries, receipts and input never wait for animation. Preserve every-publication native/mesh input cancellation, `CardDrag` cohort/click fencing, pointer-transparent effects, reduced-motion fallback, exact reset/head binding and unavailable-observation suppression. New actions supersede the entire group; same-head feedback, acknowledgments, reconnect and recovery cannot replay it. D002 disclosure lifetimes remain independent. `playAttempt` continues to hold only one own request/head/seat/card handle/original index without a face, persistence or retry; technical rejection and accepted violation remain distinct.

## Contracts and evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md): current scope and remaining exit obligations.
- [Table presentation](docs/table-presentation.md), especially §§5–8 and approved P1–P6 in §10: motion/privacy/input/reset guarantees, cosmetic tuning and fallback. Do not reopen approved choices without concrete contradiction.
- [Browser pickup contract](docs/browser-client.md#bottom-pickup-motion--117), adjacent dealing/play sections and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped interfaces/lifecycle.
- [11.7 acceptance](docs/stage-11-7-acceptance.md): executed checks, TDD, independent review, real-versus-fixture limits and earlier evidence links. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when necessary.

Executed verification: final `npm run check` passed (**564 Node tests, 9 DB skips**, format/lint/types/both builds); focused presentation gate **44/44**; added source-position assertion **2/2**; final full Chromium HTTPS/PostgreSQL suite **129/129** in19.8min; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent read-only review found no defects; its source-coordinate coverage note was resolved with an explicit old-bottom-versus-final-stack assertion before the final full gate. Agent inspected4-seat desktop/8-seat portrait midpoint captures. No production changes followed review.

Mutating runners were serial against task-created PostgreSQL18 tmpfs container `penky-117-test` on loopback55437, database `penky_117_test`. It had zero other sessions at cleanup and was removed. Do not assume a DB/server is running. Setup failures and prior failed-run qualifications remain in the linked reports; do not repeat completed investigations without regression evidence.

## Blockers, remaining requirements and exact next step

No unresolved11.7 blocker is recorded. Stump-opening, penalty/discard motion, final assets and stage-exit/manual acceptance remain. Artwork is provisional; the approximately942KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Full matches prove preserved functional HTML multiplayer, not an all-raycast polished game. Revision1.4 minigame decisions remain Stage11a.

**Next:** obtain bounded stump-opening motion scope/test-seam approval, then inspect fresh legal `stump-opened` observations, existing motion/renderer callers and tests. Preserve deliberate illegal-peek semantics and D002: only a committed legal opening moves a stump; other viewers see a back, and private peek feedback never flips/moves it. Keep exact commit binding, immediate receipts and rollback/resync cleanup. No hidden-history reconstruction, new projections or animation-driven commands. Use a confirmed disposable DB and serial mutating runners. Do not combine penalty/discard motion, final assets or Stage11a with that next increment.
