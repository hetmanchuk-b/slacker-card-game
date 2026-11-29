# Penky — fresh-session handoff

## Current objective and Git state

Prepare for the next bounded Stage11 increment, **11.4: mesh drag equivalence and the approved cosmetic pointer preview**. This handoff task authorizes documentation only; do not begin implementation until the next increment is authorized.

At preparation, `main` was clean at **`2368c5a`**, pushed to `origin/main`, with zero ahead/behind against the tracking ref. No inherited uncommitted work needed preservation. This checkpoint replaces the previous one; use `git log -1` and `git status --short` for its documentation commit and live state. Preserve newly observed unrelated changes. `.pi/` and global agent configuration remain out of scope.

## Verified progress and implementation boundary

Stages1–10 remain complete within their approved acceptance scope. **Bounded increments 11.1–11.3 are complete**, not Stage11 or milestone D. Stage11a/12 have not started; executable repetition results still follow revision1.3.

The table has a viewport-lazy Three.js foundation and bounded click input. Deck/own-stump raycasts invoke existing `GameConnection` methods. Own hand-tray buttons are **HTML sources using `CardDrag`, not hand meshes**. Original native gameplay, procedure, chat, history and result controls remain available. Small, obscured or unpainted mesh targets fail closed; mouse/pen targets require 24 CSSpx and touch 44 CSSpx. No server rules, protocol, persistence format or dependency changed in 11.3.

`GameConnectionView` cancels native and mesh input before every publication. `TableClick`/`useTableClick` currently implement click-only capture. Mesh admission reserves contacts through `CardDrag.hold()` so native/mesh sources share cohort blocking and native trailing-click suppression. The reviewed mixed-source takeover was reproduced and fixed; do not fork that coordination or reopen the completed investigation without regression evidence.

## Contracts and evidence to load

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md) and [shared completion gates](docs/stages/completion-gates.md): scope, dependencies and remaining acceptance.
- [Table presentation](docs/table-presentation.md), especially §§1,5–7,10: approved P1–P6, cosmetic tuning latitude, preview/input/reset guarantees and fallback. Warm oak/navy/classic-card direction and fixed orthographic camera remain approved; reasonable cosmetic tuning needs no repeated decision.
- [Browser click contract](docs/browser-client.md#table-click-equivalence--113) and existing drag/reset sections: current interfaces and lifecycle obligations. [D002](docs/open-decisions.md#d002--transient-disclosure-presentation) owns transient disclosure lifetimes; presentation must not extend them.
- [11.3 acceptance](docs/stage-11-3-acceptance.md): current gates, red-run qualifications, review fix and real-versus-fixture limits; links earlier static evidence. Use [docs/INDEX.md](docs/INDEX.md) for additional owners only when needed.

Verification for `2368c5a`: `npm run check` passed with 557 Node tests and 9 DB skips; full Chromium HTTPS/PostgreSQL browser suite **108/108 passed**; dedicated PostgreSQL **219 passed, 2 optional capacity skips**. Focused independent follow-up found no remaining issues. These are prior executed checks, not rerun by this documentation update. Mutating runners were serial against a task-created isolated tmpfs database, subsequently removed; do not assume a test DB or development server is running.

## Blockers, remaining requirements and exact next step

No unresolved 11.3 blocker is recorded. Remaining limits include provisional artwork, the approximately 932KB client-chunk warning, and unverified human/native-touch/assistive-technology/other-engine acceptance. Passing full matches verifies preserved HTML multiplayer, not an all-raycast match or finished Three.js presentation. Mesh dragging, pointer previews, movement animations and final assets remain incomplete; revision1.4 minigame decisions stay in Stage11a.

**Next:** obtain 11.4 authorization, then inspect the current input/render interfaces and callers. Add failing observable tests at existing client/browser seams before adapting drag input and pointer-following previews. Preserve the 8px threshold, shared contact/click suppression, exact command counts, every-publication cancellation, rollback/resync cleanup and authorized-face boundaries. Keep previews cosmetic; retain native keyboard/touch fallbacks and immediate receipts. Use a confirmed disposable DB for real checks and run independent mutating suites serially. Stop after 11.4; do not combine movement animations, final assets or Stage11a work into it.
