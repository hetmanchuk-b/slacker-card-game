# Penky — fresh-session handoff

## Current objective and Git state

Bounded **Stage11.4: mesh drag equivalence and cosmetic pointer preview** is implemented and independently reviewed, with verification qualifications below. Stop here; the next movement-animation increment requires separate scope/authorization. At task start `main` was clean at `0737829`. Use `git log -1` and `git status --short` for this increment's commit/live state; preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Implemented boundary

Stages1–10 and bounded increments11.1–11.4 are complete within their documented acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

Deck raycasts now reuse `useCardDrag`/`CardDrag` for both tap and >=8px drag release through existing commands; stumps remain click-only. Own table-hand sources remain HTML buttons, not hand meshes. A pointer-transparent fixed preview uses only the common deck back or the current authorized own-hand face. Source ownership never moves optimistically. Touch capture is limited to a projected, touch-safe deck surface; native HTML alternatives and immediate receipts remain unchanged. No rules, protocol, persistence format or dependency changed.

`GameConnectionView` still cancels native/mesh input before every publication. Keep the shared contact cohort/click suppression; do not fork gesture coordination. Graphics failure now explicitly cancels shared drag before removing the private tray. The independent reviewer identified that lifecycle gap, a failing regression reproduced it, and follow-up review found no remaining issue after the fix. Do not repeat the investigation without new evidence.

## Contracts and evidence to load

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md).
- [Table presentation](docs/table-presentation.md), especially §§5–8: cosmetic versus authoritative movement, privacy/reset/disclosure boundaries, approved tuning latitude and fallback.
- [Browser drag/preview contract](docs/browser-client.md#table-drag-equivalence-and-cosmetic-preview--114): current interfaces and lifecycle; existing click/drag/reset sections still apply.
- [11.4 acceptance](docs/stage-11-4-acceptance.md): executed checks, real-versus-fixture limits, red tests/review fix, failed-full-run qualification and earlier evidence links. Use [docs/INDEX.md](docs/INDEX.md) only for additional owners needed by the next task.

## Verification and remaining limits

Final `npm run check` passed: **557 Node tests, 9 DB skips**, types/lint/format/both builds. Final dedicated PostgreSQL: **219 passed, 2 optional capacity skips**. Final focused input/table/resource browser gate: **25/25 passed**. Independent follow-up review found no remaining issue.

The pre-review-fix full Chromium HTTPS/PostgreSQL suite passed **110/110**. The final full rerun is **not a pass**: the shell reached1200s; its child settled at **108 passed / 2 failed** with last-two-withdrawal startup target crash/worker exit. Cause is not established. No runner/DB sessions remained before the unchanged affected withdrawal file passed **5/5**. Those focused passes do not turn the failed final full run into a clean full pass; preserve this qualification. Mutating runners were serial against a task-created isolated tmpfs PostgreSQL database, now removed. Do not assume a DB/server is running.

Artwork remains provisional; the approximately934KB client-chunk warning remains. Human visual/keyboard/assistive-technology/native-touch/other-engine acceptance is unverified. Full matches verify preserved HTML multiplayer, not an all-raycast match or finished Three.js. Post-commit movement animations, final assets and stage exit remain incomplete; revision1.4 minigame decisions stay in Stage11a.

## Exact next step

Separately scope/authorize the next bounded post-commit movement-animation increment. Inspect current authorized observations/render interfaces and tests before implementation; do not infer hidden transfers from count differences or improve fidelity by expanding projections. Preserve D002 lifetimes, immediate receipts, ordinary-publication input cancellation, reset/rollback/resync cleanup, no animation-driven commands and no idle render loop. Do not combine final assets or Stage11a work into that increment.
