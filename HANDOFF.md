# Penky — fresh-session handoff

## Objective and Git state

Stage11.10 **committed public-stack discard cue** is verified and ready for publication with this checkpoint. The user separately approved bounded discard scope and the existing `TableMotion`, `GameConnection` and Playwright test seams. Stop after this increment; final assets require separate scope/source-selection and acceptance approval.

Work began from clean `main` at `bf6ec76`, synchronized with `origin/main`, without inherited edits. Use `git log -1` and `git status -sb` for the implementation commit/live push state. Preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.10** are complete within their acceptance scope, **not Stage11 or milestone D**. All listed movement types now have their bounded implementation/automated evidence; final artwork/polish and manual stage-exit acceptance remain pending. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/public-play/bottom-pickup/legal-stump-opening/penalty-transfer/discard motion and actor-only rejected-play settling. Own hand-tray sources remain HTML. `TableMotion` is still the shared consumer; do not create another coordinator or replay queue.

A discard cue requires one unambiguous fresh public played card not already in the prior public stack, prior stack size plus that card equal to the **prior projected fixed target**, then the exact contiguous committed same-game/branch head with empty table, `between-rounds`/`finished` phase and exactly that target added to discard. The bounded baseline keeps public IDs/counts, not old faces. Mixed/ambiguous feedback, state-only/count-only changes, pickup-empty boundaries, duplicate detail, wrong heads/jumps and blocked/unavailable observations cannot invent a discard. Post-boundary exits never shrink the target. A single back-only whole-stack cue travels180ms from table center to discard, without face/suit/card handle/actor-seat metadata; the existing fresh-play face explanation shares the same bounded group.

Preserve prior actor/recipient/donor visibility, source-only running penalty baselines, old-own-stump slots/opponent zone-only openings and atomic play/pickup/transfer groups. Reservations and illegal peeks never move cards. D002 retains its existing transient lifetimes and no-replay behavior. Ownership, fixed-N/round state, input and receipts never wait for animation. Every-publication native/mesh cancellation, `CardDrag` cohort/click fencing, pointer-transparent effects, reduced-motion fallback and reset/availability suppression remain unchanged. New actions supersede the group; same-head feedback, acknowledgments, reconnect and graphics recovery cannot replay it. No hidden-history reconstruction, new discard event/projection, server rule, protocol field, command, persistence format, dependency or animation coordinator changed.

## Contracts and evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md): status and remaining exit obligations. Only design approval and delivery of the listed motion types are checked; remaining gates are not waived.
- [Table presentation](docs/table-presentation.md) §§5–8 and approved P1–P6 in §10: motion/privacy/input/reset, cosmetic tuning, sourcing and fallback guarantees. Do not reopen approved choices without concrete contradiction.
- [Browser discard contract](docs/browser-client.md#committed-public-stack-discard-cue--1110), adjacent motion sections and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped behavior/lifecycle.
- [11.10 acceptance](docs/stage-11-10-acceptance.md): TDD, independent review, executed checks, typing qualification, fixture boundaries and earlier evidence. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when necessary.

Executed verification: final `npm run check` passed (**572 Node tests, 9 DB skips**, format/lint/types/both builds); new discard browser **6/6**; focused presentation **60/60**; full Chromium HTTPS/PostgreSQL **145/145** in24.1min; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent read-only review found no issues; no production changes followed review. Agent inspected4-seat desktop/8-seat portrait midpoint captures, including back-only discard versus separately authorized fresh-play face.

The real new browser case creates/starts/deals through native UI and uses only the acting seat's own DOM, public turn/top and remembered authorized reveal to reach a real discard within a finite40-command guard. It verifies exact commands, committed empty table, immediate receipt/input and state-only resync no replay. Five explicit engine/projector cases cover normal/finished boundaries, pickup-empty negative, fixed4/8 targets through exits, geometry and reset/recovery. These are not human/native/all-raycast certification.

An initial repository check failed only on new synthetic test table assignments inferred as `never[]`; using the fixture's existing `Object.assign` pattern preserved identical data/assertions and resolved typing. Current integration gates passed without reruns or relaxed limits. Prior11.8/11.9 intermittent failures remain qualified in linked reports; these passes do not claim their causes fixed. Do not repeat completed investigations without new regression evidence.

Mutating runners were serial against task-created PostgreSQL18 tmpfs container `penky-1110-test`, loopback55440, database `penky_1110_test`. It had zero other sessions at cleanup and was removed. Do not assume a DB/server is running.

## Remaining requirements and exact next step

No unresolved implementation/review defect is recorded for11.10. Final assets/polish and stage-exit/manual acceptance remain. Artwork is provisional; the approximately945KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Revision1.4 minigame decisions remain Stage11a.

**Next:** obtain bounded final-asset scope/source selection and visual acceptance approval. The approved sourcing policy does not itself select final illustrations/textures. Inspect existing procedural wood/back/face rendering and the asset-manifest/license requirements only after that scope is agreed. Preserve readable faces, identical opaque hidden backs, local/no-third-party-runtime assets, resource disposal, fallback, target-size/HTML accessibility and all current privacy/reset/input guarantees. Do not combine final assets with unresolved Stage11a mechanics or claim Stage11 exit without its human/manual obligations. Stop here rather than starting the next slice automatically.
