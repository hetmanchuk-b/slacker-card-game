# Penky — fresh-session handoff

## Objective and Git state

Stage11.9 **completed penalty-transfer motion** is verified and ready for publication with this checkpoint. The user separately approved the bounded scope/test approach through existing `TableMotion`, `GameConnection` and Playwright seams. Stop after this increment; the next slice requires separate scope/test-seam approval.

Work began from clean `main` at `432e1fa`, synchronized with `origin/main`, without inherited edits. Use `git log -1` and `git status -sb` for the implementation commit/live push state. Preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.9** are complete within their acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/public-play/bottom-pickup/legal-stump-opening/penalty-transfer motion and actor-only rejected-play settling. Own hand-tray sources remain HTML. `TableMotion` is still the shared consumer, not a second coordinator or replay queue.

Fresh motion requires the exact contiguous committed baseline. Completed transfers now retain existing validated action-head metadata locally and reuse one bounded simultaneous group. Only recipient/donor observations supply transfer faces/paths; uninvolved seats get no invented hidden movement. Reservations never move/reveal a card before completion. A running penalty may supply a **source-only** baseline and recipient identity while preserving known renderer availability; it cannot authorize motion during a procedure. Missing/paused sources or paused/procedure-blocked destinations skip travel. A completion immediately followed by another queued penalty keeps text without queuing/replaying movement when the procedure ends.

Preserve prior old-own-stump slots/opponent zone-only openings, atomic play/pickup groups and D002. Illegal peeks remain closed stationary stumps plus the existing dismissible penalty-bound actor-only notice. Ownership, fixed-N/round state, input and receipts never wait for animation. Every-publication native/mesh cancellation, `CardDrag` cohort/click fencing, pointer-transparent effects, reduced-motion fallback and reset/availability suppression remain unchanged. New actions supersede the group; same-head feedback, acknowledgments, reconnect and recovery cannot replay it. No hidden-history reconstruction, count-difference transfer inference, server rule, projection/protocol field, command, persistence format, dependency or new animation abstraction changed.

## Contracts and evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md): scope and remaining exit obligations.
- [Table presentation](docs/table-presentation.md) §§5–8 and approved P1–P6 in §10: motion/privacy/input/reset guarantees, cosmetic tuning and fallback. Do not reopen approved choices without concrete contradiction.
- [Browser transfer contract](docs/browser-client.md#completed-penalty-transfer-motion--119), adjacent motion/penalty sections and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped interfaces/lifecycle.
- [11.9 acceptance](docs/stage-11-9-acceptance.md): TDD, independent review/correction, actual checks, failed-run qualifications, fixture boundaries and earlier evidence. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when necessary.

Executed verification: final `npm run check` passed (**569 Node tests, 9 DB skips**, format/lint/types/both builds); new transfer browser **5/5**; final focused presentation **54/54**; full Chromium HTTPS/PostgreSQL **139/139** in27.3min; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent review found no production defect but identified a P2 test gap: paused-source fixture had inconsistent control/timer flags and was rejected as malformed. Both flags now agree; an added assertion verifies an accepted `observing` baseline. Corrected focused Node test and final check pass. No production changes followed review.

The new real HTTPS/PG flow creates/starts/deals through UI, starts a deliberate peek penalty, privately reserves two actual donor cards and completes through a third donor's refusal. It verifies committed ownership/input during paused motion, two recipient overlays/one per donor/none for the uninvolved seat, exactly three responses, disconnect cleanup and reconnect no replay. Four engine/projector browser scenarios and agent-inspected4-seat desktop/8-seat portrait frames supplement it, not a native/manual/all-raycast certification.

**Retained current failure:** initial focused browser gate had53 passes and one `connect ETIMEDOUT` during an existing mesh-deck-drag case's fixture migration, before UI assertions. Runner exited and DB had zero active test sessions before the unchanged browser gate passed54/54. Connection cause remains unconfirmed; no timeouts/assertions/quotas changed. Preserve prior11.8 intermittent failures in linked reports rather than claiming them fixed or repeating their investigations without new evidence.

Mutating runners were serial against task-created PostgreSQL18 tmpfs container `penky-119-test`, loopback55439, database `penky_119_test`. It had zero other sessions at cleanup and was removed. Do not assume a DB/server is running.

## Remaining requirements and exact next step

No unresolved production/review defect is recorded for11.9; the transient setup failure remains qualified above. Discard motion, final assets and stage-exit/manual acceptance remain. Artwork is provisional; the approximately944KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Revision1.4 minigame decisions remain Stage11a.

**Next:** obtain bounded discard-motion scope/test-seam approval, then inspect contiguous authorized public-stack transitions, fresh play/pickup observations and existing motion/renderer callers/tests. Animate only established committed public departures; do not invent a discarded-card event/projection, infer from state-only resync/count differences or reconstruct hidden history. Preserve fixed-N/round boundaries, exact commit binding, immediate receipts, D002 and rollback/resync cleanup. Use a confirmed disposable DB and serial mutating runners. Do not combine final assets or Stage11a with that next increment.
