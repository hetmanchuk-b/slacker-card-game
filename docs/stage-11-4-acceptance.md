# Stage11.4 — mesh drag equivalence and cosmetic pointer preview

**Scope:** bounded input/preview extension of [11.3](stage-11-3-acceptance.md), following [table presentation](table-presentation.md) §§5–8. Stage11 and milestone D are not complete. No movement animation, final artwork, server rule, protocol, persistence format or dependency changed. Own hand-tray sources remain HTML, not hand meshes.

## Delivered behavior

- Deck raycast admission enters the existing `CardDrag` controller. A sub-threshold release over the deck attempts draw once; an >=8 CSSpx drag attempts draw only on a valid existing hand/seat destination. The server still chooses stump versus hand. Stumps stay deliberate click-only inputs.
- Native deck/hand and mesh deck inputs share contact-cohort cancellation, exact command paths, singleflight and native trailing-click suppression. Canvas/deck-surface trailing clicks have no command listener. Existing native keyboard/touch alternatives and immediate receipts remain available.
- A pointer-transparent, `aria-hidden` fixed card preview follows the pointer after threshold crossing: common deck back or a face from the current authorized own hand only. Source ownership never changes while held; no hidden face lookup/cache, promise of a draw destination, legality hint or speculative move is introduced.
- Valid/invalid release removes the preview before command dispatch, if any. Publication/reset, Escape, competing contacts, capture loss, blur/hidden state, resize and teardown clear stale input. Graphics loss cancels shared drag before removing the native tray; recovery requires fresh input.
- A projected deck rectangle scopes touch capture without disabling scrolling on the whole canvas/table. Admission still checks current painted geometry, frontmost raycast, labels and 24px mouse/pen or 44px touch sizes. Only touch-safe deck surfaces use `touch-action:none`. Reduced motion tracks directly without interpolated lift/travel/return.

Implementation: `src/client/use-card-drag.ts`, `use-table-click.ts`, `TablePresentation.tsx`, `GameConnectionView.tsx`, `table-scene.ts` and `style.css`. Tests: `tests/browser/table-drag.spec.ts` plus existing controller, drag, click, table and resource suites. The [browser contract](browser-client.md#table-drag-equivalence-and-cosmetic-preview--114) owns shipped interface/lifecycle details.

## TDD and independent review

The user confirmed the existing input-controller and browser seams. Initial real mesh-drag test failed because no preview appeared after threshold crossing; it passed after shared adapter/preview implementation. Existing controller tests remain unchanged because `CardDrag` semantics were reused, not forked.

Independent read-only review found one confirmed P1: losing WebGL during a native table-hand drag removed its captured source but left the new preview active. A new observable regression reproduced preview count1 after graphics failure; `unavailable()` now calls shared `drag.cancel()` before removing the tray. The regression verifies immediate removal, zero commands, graphics recovery and a fresh successful drag. Focused independent follow-up found no remaining issue. No assertions, transport deadlines, delivery quotas or privacy guards were loosened.

## Executed verification and qualifications

All mutating runners were serial against a task-created PostgreSQL18 tmpfs container, `penky-114-test`, database `penky_114_test` on loopback port55434. It was isolated from existing databases and removed after verification.

| Check | Executed result |
| --- | --- |
| `npm run check` | Final format/lint/server+client types/Node tests/both builds passed: **557 passed, 9 DB skips** without DB configuration. |
| Initial focused browser input gate | **15/15 passed** across mesh/native click/drag and new preview tests before the review fix; expanded new tests **2/2 passed**. |
| Full Chromium HTTPS/PostgreSQL suite before the lifecycle review fix | **110/110 passed**, including UI-completed2/4/8-seat matches. This is not a full final-revision pass. |
| Final focused input/table/resource gate after the review fix | **25/25 passed**, including the reproduced graphics-loss regression and all existing presentation/resource cases. |
| Final dedicated PostgreSQL suite | **219 passed, 2 optional capacity skips**. |
| Final full-browser rerun | **Not a pass:** outer shell reached its1200s limit; child runner was then allowed to settle. It ended **108 passed / 2 failed** at20.2min: the last two withdrawal cases reported `browserContext.newPage: Target crashed` and worker exit3221225794. Cause is not established; do not silently label the run successful or infer a product regression from these startup failures. |
| Affected final withdrawal file after runner settlement | **5/5 passed** unchanged, including both failed cases. Before rerunning, no runner remained and the disposable DB had zero other sessions. This focused pass does not convert the failed full run into a clean full pass. |

Reproduce using [browser verification commands](browser-client.md#verification) and a confirmed disposable database. Final focused presentation gate:

```sh
npx playwright test tests/browser/table-drag.spec.ts tests/browser/table-click.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

## Evidence boundaries and next increment

The new mesh-deck case uses real authenticated HTTPS/PostgreSQL draw commands, committed stump placement, mouse/CDP touch and exact outgoing counts. The own-hand late-state case is explicitly an engine/projector wire fixture: authorized face/back separation, source ownership, same-head/new-epoch publication cancellation, reduced motion, invalid drop, Escape, WebGL loss/recovery and exact play counts. Existing suites cover competing native/canvas contacts, rollback/resync, source removal, private peeks/transfers, complete matches, idle rendering and fallback. None proves an all-raycast full match, physical/native touch, human visual/keyboard/assistive-technology usability or Firefox/Safari certification.

Artwork remains provisional. The approximately934KB minified /254KB gzip client-chunk warning remains; no speculative optimization was added. The final full-run startup/worker failure remains a qualification despite passing affected reruns. Post-commit movement animations, final assets and Stage11 exit/manual gates remain incomplete; Stage11a decisions are unchanged. Next: separately scope and authorize the bounded post-commit movement-animation increment; do not start it automatically.
