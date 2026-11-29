# Penky — fresh-session handoff

## Objective and Git state

Prepare the next bounded Stage11 slice: **final assets**, after separate scope/source-selection and visual-acceptance approval. This handoff task authorizes documentation only, not asset implementation.

At preparation, `main` was clean at **`cd725de`** (Stage11.10 discard motion), pushed to `origin/main`, with zero ahead/behind against the tracking ref. No inherited uncommitted work needed preservation. Use `git log -1` and `git status -sb` for this checkpoint's documentation commit/live state; preserve any newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 and bounded increments **11.1–11.10** are complete within their acceptance scope, **not Stage11 or milestone D**. Listed motion types are implemented; final artwork/polish and manual stage-exit acceptance remain pending. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table supports raycast/native input, cosmetic pointer previews, committed dealing/play/pickup/legal-stump-opening/penalty-transfer/discard motion and actor-only rejection settling. Own hand-tray sources remain HTML. Reuse `TableMotion`; do not add another coordinator or replay queue.

Discard requires fresh unambiguous public play plus the exact contiguous committed completion of the prior projected fixed target. It is a back-only whole-stack cue, not a new discard event/projection or face cache. Pickup-empty and state-only/count-only changes cannot invent it. Preserve viewer-specific faces, source-only penalty baselines, stationary reservations/illegal peeks, D002 lifetimes, immediate ownership/input/receipts and shared reset cancellation. No gameplay, wire, persistence or dependency contract changed.

## Owning contracts and verification evidence

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [completion gates](docs/stages/completion-gates.md): current status and remaining exit obligations. Only design approval and listed motion delivery are checked; other gates remain.
- [Table presentation](docs/table-presentation.md) §§5–8 and approved **P1–P6** in §10: interaction, motion/privacy/reset, sourcing, resource and fallback guarantees. Cosmetic tuning latitude remains approved; do not reopen settled choices without concrete contradiction.
- [Browser discard contract](docs/browser-client.md#committed-public-stack-discard-cue--1110), adjacent motion sections and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped lifecycle and disclosure boundaries.
- [11.10 acceptance](docs/stage-11-10-acceptance.md): TDD, independent review, real-versus-fixture limits, executed gates and earlier evidence links. Use [docs/INDEX.md](docs/INDEX.md) only for additional owners when necessary.

For `cd725de`, `npm run check` passed (**572 Node tests, 9 DB skips**, format/lint/types/both builds); new discard browser **6/6**; focused presentation **60/60**; full Chromium HTTPS/PostgreSQL **145/145**; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Independent review found no issues. These are prior executed checks, not rerun for this documentation task. Real UI gameplay and explicit engine/projector fixtures retain distinct evidence boundaries; screenshots/full matches are not human/native/all-raycast certification.

The task-created disposable PostgreSQL container was removed after verification. Do not assume a DB/server is running. Use confirmed disposable databases and serial mutating runners. Preserve typing corrections and earlier intermittent-failure qualifications in linked reports; do not repeat completed investigations without new regression evidence.

## Blockers, remaining requirements and exact next step

No unresolved11.10 implementation/review defect is recorded. Final-asset selection is **not yet authorized**: approved sourcing policy does not select actual illustrations/textures. Artwork remains provisional; the approximately945KB chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Revision1.4 minigame decisions remain Stage11a.

**Next:** request bounded final-asset scope/source-selection and visual-acceptance approval. Once approved, inspect existing procedural wood/back/face rendering and asset-manifest/license requirements. Preserve readable faces, identical opaque hidden backs, local assets without third-party runtime requests, disposal/fallback, safe targets, HTML alternatives and privacy/reset/input guarantees. Do not begin final assets, Stage11a or Stage12 automatically, or claim Stage11 exit without its manual obligations.
