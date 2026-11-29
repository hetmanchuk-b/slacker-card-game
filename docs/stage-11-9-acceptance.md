# Stage11.9 — committed penalty-transfer presentation

**Scope:** separately user-approved bounded penalty-transfer motion through existing `TableMotion`, `GameConnection` and Playwright seams, extending [11.8](stage-11-8-acceptance.md) under [table presentation](table-presentation.md) §§6–8. Stage11/milestone D are not complete. Discard motion, final artwork and Stage11a remain outside this increment. No gameplay rule, projection, protocol/wire field, command, persistence format, dependency or new animation abstraction changed.

## Delivered behavior

- `GameStream.Transfer` retains detached existing action-head metadata locally, not a new protocol field. Existing donor/recipient validation and seven-transfer bound remain. Fresh completed observations alone establish movement: reservations, acknowledgments, count differences and private history never do.
- Existing `TableMotion` can retain a running penalty as a **source-only** baseline with its recipient identity. That baseline cannot initiate dealing/play/opening/pickup/return motion or travel during a procedure. It preserves known renderer availability across penalty publications rather than accidentally making unavailable sources eligible.
- Transfer motion requires the exact contiguous committed completion head, matching the source recipient and observation heads. Missing/paused sources and paused/procedure-blocked destinations skip travel. If another queued penalty starts in the same action, current text remains but no movement is queued or replayed when it ends.
- Each viewer's permitted transfers form one bounded simultaneous group using the established overlay/lifecycle. Recipients see their observed incoming donations; each donor sees only their own donation; uninvolved viewers receive no transfer observation, face or invented path. No hidden donor selection, count or face is reconstructed.
- The existing pointer-transparent, `aria-hidden` overlays use220ms ease-out transforms between observed hand zones, with the own HTML tray at the local source/destination. Current ownership, input and receipts remain immediate, independent of motion completion. No animation sends commands or extends D002 disclosure lifetimes.
- New actions supersede the whole group. Same-head updates/acknowledgments, state-only resync, resume and graphics recovery cannot replay skipped/finished transfers. Existing rollback/route/epoch, pause/procedure, disconnect/uncertainty, unavailable/hidden, resize/preference and teardown cancellation apply; reduced motion omits travel.

Implementation: `src/client/table-motion.ts`, `game-stream.ts`, `table-scene.ts`, `TablePresentation.tsx`, `style.css`. [Browser contract](browser-client.md#completed-penalty-transfer-motion--119) owns shipped behavior.

## TDD and independent review

The first connection test failed because completion produced no committed transfer motion; the minimal exact-head/source-only path made it pass. A further failing test required all permitted donations to share the existing atomic group. The first browser test then failed with only one of two recipient overlays; extending the renderer's existing group traversal, hand-zone paths and face styling resolved it. No assertions were weakened.

Three new connection tests cover stationary reservations/acknowledgments, exact commit gaps, one-time consumption, multiple donations and whole-group disconnect, mismatched heads, missing/paused sources, queued-procedure suppression, count-only updates, epoch/pause/rollback/uncertainty/unavailable boundaries and no replay. Existing decoder expectations now require the exact retained transfer head.

Independent read-only review of the working-tree implementation/tests found **no production defects**. It identified a **P2 test-coverage defect**: the paused-source fixture set control pause without pausing its penalty timer, so the decoder rejected a malformed baseline instead of exercising a valid paused source. The parent corrected both flags and added an assertion that the connection remains `observing`. The corrected focused Node test and final repository gate pass. This was a real fixture correction, not an assertion relaxation. No production changes followed review; parent owns executed integration gates.

## Executed verification

All mutating runners ran serially against task-created isolated PostgreSQL18 tmpfs container `penky-119-test`, database `penky_119_test`, loopback55439. It had zero other sessions at cleanup and was removed after verification. No shared/valuable database was used.

| Check | Result |
| --- | --- |
| Final `npm run check` | **569 Node tests passed, 9 DB skips**; format/lint/server+client types/both builds passed without DB configuration. |
| New transfer browser cases | **5/5 passed**: four explicit engine/projector scenarios and one real HTTPS/PostgreSQL two-donor completion flow. |
| Initial focused presentation/input/resource gate | **53 passed, 1 failed**,6.5min: PostgreSQL connection timeout during an existing case's fixture migration/setup; not counted as a pass. |
| Corrected paused-source Node test | **1/1 passed**, with valid pause flags and an accepted-baseline assertion. |
| Final focused presentation/input/resource gate | **54/54 passed**,6.5min; unchanged browser timeouts/assertions. |
| Full Chromium HTTPS/PostgreSQL browser gate | **139/139 passed**,27.3min; includes UI-completed2/4/8-seat matches and all new cases. No outer timeout/interrupted run. |
| Dedicated PostgreSQL gate | **219 passed, 2 optional capacity skips**. |
| Independent review | No production defects; P2 paused-source fixture coverage defect corrected as above. |

The initial focused failure was `connect ETIMEDOUT 127.0.0.1:55439` at `migrate`'s `pool.connect()` in fixture setup for the existing real mesh-deck-drag case. It occurred before that case's UI assertions, not in transfer logic. The runner exited and the DB had zero active test sessions before the unchanged browser gate reran successfully. The transient connection cause was not established or claimed fixed; no timeout, quota, receipt or privacy assertion changed. Socket-close teardown diagnostics and deliberately tested WebGL initialization errors also appeared in browser logs. Earlier reports retain their own failed-run qualifications.

Reproduce with a confirmed disposable DB using [browser verification](browser-client.md#verification). Focused gate:

```sh
npx playwright test tests/browser/table-transfer.spec.ts tests/browser/table-stump.spec.ts tests/browser/table-pickup.spec.ts tests/browser/table-play.spec.ts tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

## Evidence boundaries and remaining work

The new real HTTPS/PostgreSQL case uses UI membership/agreements/start/manual dealing, waits for the real reveal, deliberately peeks to start a penalty and reserves two donors' actual own cards. Before completion those cards remain in donor hands with no overlays or recipient disclosure. A third donor refuses; committed completion moves ownership immediately and creates exactly two recipient overlays, one per donor and none for the uninvolved refuser. Enabled hand input and exactly three outgoing penalty responses are checked while motion is paused. Disconnect removes the entire group; reconnect/resync cannot replay private faces or responses. D002's ordinary peek lifecycle remains unchanged.

Explicit engine/projector wire scenarios verify grouped private surfaces, unavailable/reduced-motion suppression, source/destination tray alignment, no replay and scaled4/8-seat geometry. They are not persisted/authenticated scenario-reachability claims. Agent inspected deterministic midpoint captures `transfer-4-1280.png` / `transfer-8-360.png` in Playwright output directories, showing only an authorized recipient face. This is not human visual/keyboard/assistive-technology/native-touch/other-engine certification. Existing full matches remain functional HTML multiplayer evidence, not a polished all-raycast game.

Artwork is provisional; Vite's approximately944KB minified /257KB gzip client-chunk warning remains without speculative optimization. Discard motion, final assets and stage-exit/manual acceptance remain pending; revision1.4 minigame decisions remain Stage11a. **Next:** separately scope/authorize bounded discard motion; stop after this increment.
