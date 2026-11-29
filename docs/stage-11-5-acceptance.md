# Stage11.5 — post-commit dealing motion

**Scope:** separately approved, bounded dealing-only extension of [11.4](stage-11-4-acceptance.md), under [table presentation](table-presentation.md) §§6–8. Stage11 and milestone D are not complete. Other movement types, final artwork, Stage11a and release hardening remain outside this increment. No server rules, wire fields, commands, persistence format or dependency changed.

## Delivered behavior

- A fresh successful draw may produce one short, back-only overlay after its exact committed baseline arrives. The observed game/branch/version must match, and the baseline must be contiguous with the prior dealing baseline. No count-difference inference, hidden-card reconstruction, turn prediction or movement from an acknowledgment is used.
- The existing connection subscriber processes public draw/head metadata synchronously before React display updates, preserving the ordinary action/state gap without waiting on graphics. `GameStream.Draw` retains a detached copy of its already validated action head; this is local presentation metadata, not a new projection or authority source.
- The renderer uses current camera geometry for the deck origin, card size and observed actor's stump/opponent-hand destination; own-hand draws end in the current authorized HTML tray. The final draw still has an origin when the deck mesh disappears. An `aria-hidden`, pointer-transparent shared back moves with a220ms ease-out transform and is removed on completion.
- Baseline cards/ownership, private/public notices, receipts and native input update immediately. The overlay contains no face or card handle, never dispatches commands and never locks input. Wrong-turn/rejected/uncertain draws retain existing text without invented movement. No lift/return cue is added for those attempts.
- Newer actions supersede old work. Same-head publications cannot restart it; state-only head jumps snap without inference. Pause/procedures, rollback, new epoch/game/branch, assigned-null state, disconnect/uncertainty, hidden state, resize, graphics loss and teardown cancel stale work. Known offscreen/failed-renderer observations are skipped rather than replayed on return/recovery. Retiring-table callbacks cannot cancel the next action's pending draw.
- Reduced motion omits travel, leaving the committed view/text. Geometry remains on-demand; the bounded DOM compositor animation has no idle GPU loop. Finish/teardown cancel animations, callbacks and transient nodes; expired disclosure lifetimes remain independently owned by D002.

Implementation: `src/client/dealing-motion.ts`, `GameConnectionView.tsx`, `TablePresentation.tsx`, `table-scene.ts`, `game-stream.ts` and `style.css`. [Browser client](browser-client.md#post-commit-dealing-motion--115) owns the current interface/lifecycle contract.

## TDD and independent review

The user approved dealing-only scope and existing `GameConnection`/Playwright seams. The first real draw test failed because no motion overlay appeared. Subsequent observable failures drove the smallest corrections: state-only head jumps must cancel, moving-card dimensions must match the deck, and the terminal animation frame must remain at its destination until removal. An interruption case also exposed an old table's visibility callback cancelling the following action's pending draw; cancellation is now baseline-bound rather than global to an unrelated pending draw. No assertions were weakened to pass.

Independent review found two confirmed issues:

1. **P1 unavailable observation replay:** a real browser regression received a draw while offscreen, then another while graphics-unavailable; recovery reproduced a retained overlay. Known availability now suppresses fresh observations, and unavailable refreshes consume matching-head moves. Initial visibility discovery remains distinct from known unavailability; retiring callbacks are fenced.
2. **P2 action-head mismatch:** a public connection-seam fixture delivered draw action version99 followed by state version1 after baseline0; motion incorrectly started. Retaining the detached validated draw action head and requiring exact match now suppresses that overlay while leaving the current baseline authoritative.

The new regression tests pass. Focused independent follow-up verified both fixes, including batched publications, and found no remaining issue. Reviewer verification was static; the parent ran all gates. No transport deadline, delivery quota, privacy guard or gameplay assertion was relaxed.

## Executed verification

Mutating runners were serial against a task-created isolated PostgreSQL18 tmpfs container, `penky-115-test`, database `penky_115_test`, loopback port55435. It had zero other sessions at cleanup and was removed after verification. No shared/valuable DB was used.

| Check | Result |
| --- | --- |
| `npm run check` after review fixes | **559 Node tests passed, 9 DB skips**, format/lint/server+client types and both builds passed without DB configuration. |
| Focused input/table/resource browser gate before review fixes | **30/30 passed**; not a final-revision full gate. |
| Final dealing browser file after both review fixes | **6/6 passed**. |
| Final full Chromium HTTPS/PostgreSQL browser suite | **116/116 passed**,19.2min, including all UI-completed2/4/8-seat matches and existing reset/privacy/input/resource workflows. Outer command allowed2700s; no runner timeout or interrupted gate occurred. |
| Final dedicated PostgreSQL suite | **219 passed, 2 optional capacity skips**. |
| Independent review | Initial P1/P2 reproduced and fixed; focused follow-up: no remaining issue. |

Reproduce with a confirmed disposable DB using the [browser verification commands](browser-client.md#verification). Focused presentation command:

```sh
npx playwright test tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

The [11.4 report](stage-11-4-acceptance.md) retains its earlier failed final-full-run qualification and affected-file rerun; this increment's clean final gate does not rewrite that historical outcome or establish its cause.

## Evidence boundaries and remaining work

All six new browser cases use real authenticated HTTPS/PostgreSQL draws through native controls, including exact outgoing command counts, both stump passes, hand draws, wrong-turn attempts and the zero-deck final draw. Tests pause only cosmetic Web Animations for deterministic inspection/cancellation and explicitly finish them for cleanup; this is not a game timer or production debug endpoint. Node tests at the existing connection seam use deterministic wire fixtures for immediate receipts, retained feedback, same-head pause/resume, state-only head jumps, new epochs and deliberately mismatched action metadata. Existing full-suite rollback/resync/privacy scenarios remain intact.

Captured and agent-inspected midpoint frames cover4-seat1280px desktop and8-seat360px portrait, with back-only surfaces, preserved local orientation and scaled card geometry. The browser tests reproduce these as `dealing-4-1280.png` / `dealing-8-360.png` in their Playwright output directories. This is not human visual/interaction review. The synthetic visibility event is lifecycle evidence, not native background-tab/device certification. Native touch, assistive technology, human keyboard usability and Firefox/Safari remain unverified.

Artwork remains provisional. Vite's approximately938KB minified /255KB gzip client-chunk warning remains; no speculative optimization was added. Legal/rejected play, pickup, stump-opening, penalty and discard motion plus final assets and full stage-exit/manual acceptance remain incomplete. Revision1.4 result/minigame decisions remain in Stage11a. **Next:** separately scope/authorize the bounded play-motion increment; stop here rather than starting it automatically.
