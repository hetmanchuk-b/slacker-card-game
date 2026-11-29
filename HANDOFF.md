# Penky — fresh-session handoff

## Current objective and Git state

Bounded **Stage11.5: post-commit dealing motion** is implemented, verified and independently reviewed. Stop here; separately scope/authorize the next play-motion increment. At task start `main` was clean at `e0644cd`. Use `git log -1` / `git status --short` for this increment's publication and live state; preserve newly observed unrelated work. `.pi/` and global agent configuration remain out of scope.

## Implemented boundary

Stages1–10 and bounded increments11.1–11.5 are complete within their documented acceptance scope, **not Stage11 or milestone D**. Stage11a/12 have not started; executable repetition results still follow revision1.3.

Deck/stump raycasts, shared `CardDrag` mesh/native contact fencing and cosmetic pointer previews remain unchanged. Own hand-tray sources are HTML buttons, not hand meshes. The new dealing-only overlay is a shared back moving to the actual observed actor after its exact contiguous committed baseline. Geometry updates immediately; motion cannot dispatch commands, expose faces, promise a future destination, delay receipts or lock input. No server rule, wire field, command, persistence format or dependency changed.

`DealingMotion` consumes existing connection publications synchronously before React updates. `GameStream.Draw` retains only the already validated action head plus existing public actor/destination; no new projection or private knowledge cache was introduced. An observation may bridge its ordinary action/state gap once. Same-head controls, state-only reconnect/head jumps and retained draw feedback cannot restart it. Known offscreen/failed-renderer draws are skipped. Availability callbacks are baseline-bound so an old table cannot cancel the next pending draw.

The renderer uses a bounded DOM transform animation, not an idle GPU loop. Reduced motion omits travel. Reset, pause/procedures, new epoch/game/branch, disconnect/uncertainty, hidden state, resize, graphics failure and teardown cancel stale work. Keep `GameConnectionView`'s existing every-publication native/mesh input cancellation separate from matching explanatory motion. Do not fork the shared gesture coordinator or reintroduce ownership optimism.

## Contracts and evidence to load

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md).
- [Table presentation](docs/table-presentation.md), especially §§5–8: approved cosmetic latitude, authoritative versus cosmetic motion, disclosure/reset/privacy and fallback guarantees.
- [Browser dealing-motion contract](docs/browser-client.md#post-commit-dealing-motion--115), plus existing input/reset sections for affected callers.
- [11.5 acceptance](docs/stage-11-5-acceptance.md): real-versus-fixture evidence, executed gates, red tests, reviewed lifecycle/action-head fixes and remaining limits; links earlier evidence. Use [docs/INDEX.md](docs/INDEX.md) only for additional owners needed by the next task.

## Verification and remaining limits

Final `npm run check`: **559 Node tests passed, 9 DB skips**, format/lint/types/both builds passed. Final full Chromium HTTPS/PostgreSQL browser suite: **116/116 passed** in19.2min with no outer timeout. Final dedicated PostgreSQL: **219 passed, 2 optional capacity skips**. Focused independent follow-up found no remaining issue after both confirmed findings were reproduced and fixed. Do not repeat those investigations without concrete regression evidence.

All mutating runners were serial against a task-created isolated tmpfs DB; it had zero other sessions at cleanup and was removed. Do not assume a DB/server is running. The prior [11.4 report](docs/stage-11-4-acceptance.md) still owns its failed final-full-run qualification; the clean current gate does not rewrite that history or establish its cause.

Artwork remains provisional; the approximately938KB client-chunk warning remains. Agent-inspected deterministic midpoint screenshots cover4-seat desktop and8-seat360px portrait, not human visual/keyboard/assistive-technology/native-touch/other-engine acceptance. Full matches verify preserved HTML multiplayer, not an all-raycast finished Three.js game. Other movement types, final assets and stage exit remain incomplete; revision1.4 minigame decisions remain Stage11a.

## Exact next step

Separately scope/authorize the next bounded play-motion increment. Inspect existing public played-card/violation observations, own-card source handling and renderer callers/tests first. Preserve fresh-action attribution, exact head binding, immediate receipts, D002 lifetimes, no count-difference inference or hidden transfer reconstruction, no new projections, no animation-driven commands and reset/rollback/resync cleanup. Do not combine pickup/penalty/discard/final assets or Stage11a into that increment without explicit scope approval.
