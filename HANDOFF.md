# Penky — fresh-session handoff

## Objective and Git state

Stage11.8 **legal stump-opening motion** is verified and ready for publication with this checkpoint. The user explicitly approved bounded implementation through existing `TableMotion`, `GameConnection` and Playwright seams, preserving D002 and no new animation abstractions/protocol changes. Stop after this increment; the next slice requires separate scope/test-seam approval.

Work began from clean `main` at `2382c9e`, synchronized with `origin/main`, without inherited edits. Use `git log -1` and `git status -sb` for the implementation commit/live push state. Preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.8** are complete within their acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/public-play/bottom-pickup/legal-stump-opening motion and actor-only rejected-play settling. Own hand-tray sources remain HTML. `TableMotion` remains the shared consumer; do not create another coordinator or replay queue.

Fresh motion requires the exact contiguous committed baseline. A legal `stump-opened` observation now retains existing validated action-head metadata locally. Prior authorized own-stump handles identify the chosen old slot even when the remaining stump recenters. Other viewers know only the actor/stump zone and get a back moving from zone center, never a guessed hidden side/card identity or a private face. The baseline must confirm the observed removal and owner hand arrival. Count-only changes and private-peek feedback never initiate movement. D002 illegal peeks remain stationary closed stumps plus the existing dismissible, penalty-bound actor-only notice.

Preserve existing atomic play/pickup groups, exact action binding, current authorized faces and no hidden-history reconstruction. Ownership, fixed-N/round state, input and receipts never wait for animation. Every-publication native/mesh cancellation, `CardDrag` cohort/click fencing, pointer-transparent effects, reduced-motion fallback and availability/reset suppression remain unchanged. New actions supersede motion; same-head feedback, acknowledgments, reconnect and recovery cannot replay it. No server rule, projection, protocol field, command, persistence format, dependency or new animation abstraction changed.

## Contracts and evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md): scope and remaining exit obligations.
- [Table presentation](docs/table-presentation.md) §§5–8 and approved P1–P6 in §10: motion/privacy/input/reset guarantees, cosmetic tuning and fallback. Do not reopen approved choices without concrete contradiction.
- [Browser opening contract](docs/browser-client.md#legal-stump-opening-motion--118), adjacent motion sections and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped interfaces/lifecycle.
- [11.8 acceptance](docs/stage-11-8-acceptance.md): TDD, independent review, actual checks, failed-run qualifications, fixture boundaries and earlier evidence. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when necessary.

Executed verification: final `npm run check` passed (**566 Node tests, 9 DB skips**, format/lint/types/both builds); new opening browser **5/5**; focused presentation **49/49**; final full Chromium HTTPS/PostgreSQL **134/134** in27.2min; final dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent read-only review found no issues; no production changes followed review. Agent inspected4-seat desktop/8-seat portrait midpoint captures. Legal-opening motion uses explicit engine/projector wire scenarios; the new real HTTPS/PG case proves illegal-peek D002/no-motion behavior. Existing full matches retain their genuine UI-command evidence, not an all-raycast certification.

**Retained failures:** the initial full browser run had133 passes and one existing8-seat dealing30s timeout near final reload/reconnect. Unchanged isolated rerun passed in28.3s, followed by the full clean gate. Initial PostgreSQL run had217 passes,2 failures (one child plus parent),2 skips: existing spectator-authorization test's trusted setup finisher received a rejected command before the authorization assertions. Rejection cause was not established. Its unchanged full rerun passed. No timeouts/assertions/quotas or production code were changed to obtain clean reruns. Preserve these qualifications; do not claim the intermittent causes fixed.

Mutating runners were serial against task-created PostgreSQL18 tmpfs container `penky-118-test`, loopback55438, database `penky_118_test`. It had zero other sessions at cleanup and was removed. Failed runners had exited/no active test DB sessions before reruns. Do not assume a DB/server is running. Do not repeat completed investigations without new regression evidence.

## Remaining requirements and exact next step

No unresolved implementation/review defect is recorded for11.8; intermittent gate failures above remain qualified. Penalty/discard motion, final assets and stage-exit/manual acceptance remain. Artwork is provisional; the approximately943KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Revision1.4 minigame decisions remain Stage11a.

**Next:** obtain bounded penalty-transfer motion scope/test-seam approval, then inspect fresh completed `penalty-transfer` observations, existing motion/renderer callers and tests. Preserve donor/recipient-only face visibility and reservation semantics: reserved cards stay in donors' hands until authoritative completion; uninvolved seats receive no invented hidden transfer. Keep exact commit binding, immediate receipts, D002 and rollback/resync cleanup. No new projections, hidden-history reconstruction or animation-driven commands. Use a confirmed disposable DB and serial mutating runners. Do not combine discard motion, final assets or Stage11a with that next increment.
