# Stage11.7 — committed bottom-pickup presentation

**Scope:** separately approved bottom-pickup increment under [table presentation](table-presentation.md) §§6–8, extending [11.6](stage-11-6-acceptance.md). User approved the bounded scope and existing observation/motion, `GameConnection` and Playwright test seams. Stage11/milestone D are not complete. Stump-opening, penalty/discard motion, final artwork and Stage11a remain outside this increment. No server rule, projection, wire field, command, persistence format or dependency changed.

## Delivered behavior

- Existing `TableMotion` handles fresh manual/automatic `bottom-taken` observations only after their exact contiguous committed baseline. `GameStream` retains detached existing action-head metadata locally. No count-difference movement inference, hidden-history reconstruction, new coordinator or replay queue is added.
- The prior authorized table size and ordered explicit play/pickup observations locate each bottom source before it disappears. This works across empty-table/new-round boundaries and for a card played then picked up in the same action. One bounded atomic group preserves the existing public-play explanation alongside multiple automatic pickups, or a manual pickup followed by automatic pickups. All effects share cancellation/consumption rather than scheduling later game steps.
- Pickup travel uses220ms ease-out from the old bottom position to the observed recipient's projected hand zone or own HTML tray. Only that recipient gets the authorized face on the overlay; other viewers get a symmetric back for the entire trip, with no face text, suit or card handle on that surface. Existing fresh public HTML feedback remains available independently.
- Ownership, fixed-N/round transitions, input and delivery receipts remain immediate. No animation dispatches commands, changes rules, locks controls or extends D002 disclosure lifetimes. Reduced motion omits travel, retaining the committed static view/text.
- The existing reset/head/availability lifecycle covers the whole group: newer actions supersede it; same-head updates/acknowledgments cannot restart it. Suspension/procedures, rollback/resync/epoch/route changes, disconnect/uncertainty, unavailable graphics, hidden state, resize, preference changes and teardown cancel rather than replay. Graphics recovery rebuilds only current authorized state. DOM transforms remain pointer-transparent and `aria-hidden`; no idle GPU loop is introduced.

Implementation: `src/client/table-motion.ts`, `TablePresentation.tsx`, `table-scene.ts`, `game-stream.ts` and `style.css`. [Browser contract](browser-client.md#bottom-pickup-motion--117) owns shipped behavior.

## TDD and independent review

Connection-seam tests first failed because no committed pickup appeared; the minimal exact-head path made them pass. A further failing test required multiple automatic pickups to coexist with the existing play explanation, then the shared atomic group was implemented. The first browser manual-pickup test exposed the not-yet-adapted renderer showing a public face on the opponent destination; recipient-only faces, back styling and the old-bottom path resolved it. No assertion was weakened to pass.

Three new connection-seam tests cover commit gaps/mismatched heads, acknowledgment independence, same-head consumption, suspension/resume, multiple automatic pickups with fixed target, whole-group disconnect, unavailable/recovery suppression, uncertainty, rollback, procedure, epoch and state-only head jumps. The decoder expectation now requires exact retained pickup-head metadata, not ignored metadata.

Independent read-only review of the implementation and tests against `22fbec4` found **no defects**, with an OK-with-notes verdict. Its coverage note identified that the layout case captured but did not assert the old source coordinate. An explicit assertion now distinguishes the three-card pre-pickup bottom (0.32 projected card widths left of center) from the final two-card bottom (0.16); both4/8-seat cases and the final full browser gate pass. The reviewer did not execute runners; parent verification is below. No production changes followed review.

## Executed verification

Mutating runners ran serially against task-created isolated PostgreSQL18 tmpfs container `penky-117-test`, database `penky_117_test`, loopback port55437. It had zero other sessions at cleanup and was removed after verification. No shared/valuable database was used. Docker Desktop initially was stopped; it was started explicitly. An initial container command failed before creation because MSYS converted the mount path; retrying with path conversion disabled created the intended isolated container. Neither setup failure is counted as a passing check.

| Check | Result |
| --- | --- |
| Final `npm run check` | **564 Node tests passed, 9 DB skips**; format/lint/server+client types/both builds passed without DB configuration. |
| New pickup browser cases | **6/6 passed**: five labeled engine/projector scenarios and one real HTTPS/PostgreSQL UI flow. |
| Focused presentation/input/resource gate | **44/44 passed**,4.4min. The source-coordinate assertion was subsequently added and its two affected cases passed separately. |
| Final full Chromium HTTPS/PostgreSQL browser suite | **129/129 passed**,19.8min, including that source assertion and UI-completed2/4/8-seat matches. No outer timeout/interrupted run. |
| Dedicated PostgreSQL suite | **219 passed, 2 optional capacity skips**. |
| Independent review | No defects; source-coordinate coverage note resolved as above. |

Reproduce with a confirmed disposable database using [browser verification](browser-client.md#verification). Focused gate:

```sh
npx playwright test tests/browser/table-pickup.spec.ts tests/browser/table-play.spec.ts tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

The prior reports retain their historical failed-run qualifications. Browser logs included socket-close teardown diagnostics and the deliberately exercised WebGL initialization failure; all assertions passed. No timeouts, quotas, privacy assertions or receipt requirements were relaxed.

## Evidence boundaries and remaining work

The new real HTTPS/PostgreSQL case bootstraps lobby membership/agreements/start through UI, manually deals, waits for the real reveal, plays one own card and takes that exact bottom through the native control. It verifies committed hand ownership, recipient-only overlay face/opponent back, accepted feedback and enabled input while cosmetic motion is paused, exactly one outgoing pickup, and state-only resync without replay. Automatic pickup chains are explicitly engine/projector wire scenarios, not claims of persisted/authenticated automatic-chain reachability from the real initial deal.

Projected scenarios verify manual pickup, two automatic pickups alongside a play, empty-table round completion, unchanged fixed target, new-action supersession, reduced motion, epoch reset, source coordinates, scaled faces and resize suppression. Agent-inspected deterministic midpoint captures (`pickup-4-1280.png`, `pickup-8-360.png` in Playwright output directories) show authorized own face travel at4-seat desktop and8-seat360px portrait. Screenshot evidence is not human visual/interaction review, physical touch, assistive-technology or other-engine certification. Existing full matches still prove preserved functional HTML multiplayer, not an all-raycast polished game.

Artwork remains provisional; Vite's approximately942KB minified /257KB gzip client-chunk warning remains without speculative optimization. Stump-opening, penalty/discard motion, final assets and stage-exit/manual acceptance are pending. Revision1.4 minigame decisions remain Stage11a. **Next:** separately scope/authorize bounded stump-opening motion; stop after this increment.
