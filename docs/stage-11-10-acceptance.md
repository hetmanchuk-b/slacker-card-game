# Stage11.10 — committed public-stack discard cue

**Scope:** separately user-approved bounded discard motion through existing `TableMotion`, `GameConnection` and Playwright seams, extending [11.9](stage-11-9-acceptance.md) under [table presentation](table-presentation.md) §§6–8. The listed movement types are now delivered within their bounded automated scope, **not completed Stage11/milestone D**. Final assets/polish, human acceptance and Stage11a remain outside this increment. No gameplay rule, projection/protocol field, command, persistence format, dependency or new animation coordinator changed.

## Delivered behavior

- The prior running-round baseline retains authorized public stack IDs, projected fixed target and discard count, not old faces or hidden history. One fresh played-card observation, not already in that stack, can be a candidate only when prior stack size plus that play equals the prior fixed target. Mixed/ambiguous feedback or transfers do not establish a discard candidate.
- The candidate becomes a cue only at its exact contiguous same-game/branch committed head, with an empty final table, `between-rounds`/`finished` phase and exactly the prior fixed target added to discard. Post-boundary active-seat counts cannot shrink that target. State-only/count-only changes, pickup-empty boundaries, missing/duplicate detail, wrong heads, jumps and blocked/unavailable observations skip rather than invent movement. Pickups in earlier actions update the baseline normally; an automatic pickup chain clearing the table produces no discard cue.
- One common-back **whole-stack cue**, carrying the established count, travels180ms from table center to the discard zone. It has no face text, suit, card handle or actor-seat DOM metadata and cannot be positioned at an own-hand source. The fresh played face retains its existing independent explanation within the same bounded atomic group. No discarded-card event/projection, face journal, second coordinator or replay queue is introduced.
- Authoritative table/discard/ownership/round state, input and receipts update immediately, independent of motion completion. The group waits for all cosmetic effects to finish only to remove its overlays, never to dispatch a command or advance rules. Existing new-action supersession, same-head/ack no replay, pause/procedure, rollback/resync/epoch/route, disconnect/uncertainty, unavailable/hidden, resize/preference/recovery and teardown cleanup apply. Reduced motion omits travel; D002/private disclosure lifetimes are unchanged.

Implementation: `src/client/table-motion.ts`, `table-scene.ts`, `TablePresentation.tsx`. Existing back styling, action decoder and connection command paths are reused unchanged. [Browser contract](browser-client.md#committed-public-stack-discard-cue--1110) owns shipped behavior.

## TDD and independent review

The first connection-seam test failed because the otherwise committed play lacked the expected discard cue. The smallest source/commit proof made it pass. The first browser case then failed because there was no discard overlay; the back-only table-to-discard effect was added to the existing group. No privacy, timing, receipt or gameplay assertion was weakened.

Three new connection tests cover exact commit gaps and acknowledgment independence, original fixed target despite exits, one-time consumption; count-only/state-only changes, pickup-empty, missing/mixed feedback, short sources, duplicate cards, wrong heads/jumps/deltas, retained table and unfinished phases; and whole-group new-action, pause, rollback, epoch, uncertainty and availability cancellation. Negative tests assert the used baseline fields remain accepted rather than accidentally passing through malformed-message rejection.

The initial repository check reached typecheck and failed because the inherited synthetic wire helper infers its initially empty `table` as `never[]`. New test table assignments were expressed through the fixture's established `Object.assign` pattern, retaining identical data and assertions. The subsequent and final repository checks pass. This was a test typing correction, not a production change or relaxed check.

Independent read-only review of the implementation and tests found **no issues**, with an OK-with-notes verdict subject to parent gates. It checked exact public proof, fixed target, ID-only baseline, back-only/actor-free geometry, group cancellation and real-versus-fixture coverage. The reviewer ran no workloads; parent owns executed checks below. No production changes followed review.

## Executed verification

All mutating runners ran serially against task-created isolated PostgreSQL18 tmpfs container `penky-1110-test`, database `penky_1110_test`, loopback55440. It had zero other sessions at cleanup and was removed after verification. No shared/valuable database was used.

| Check | Result |
| --- | --- |
| Final `npm run check` | **572 Node tests passed, 9 DB skips**; format/lint/server+client types/both builds passed without DB configuration. Initial test typing failure is qualified above. |
| New discard browser cases | **6/6 passed**: five explicit engine/projector cases and one real HTTPS/PostgreSQL UI-native discard flow. |
| Focused presentation/input/resource gate | **60/60 passed**,7.7min. |
| Full Chromium HTTPS/PostgreSQL browser gate | **145/145 passed**,24.1min; includes UI-completed2/4/8-seat matches and all new cases. No outer timeout/interrupted run. |
| Dedicated PostgreSQL gate | **219 passed, 2 optional capacity skips**. |
| Independent review | No issues; actual gates remain parent-owned. |

Browser logs included socket-close teardown diagnostics and the intentionally tested WebGL initialization failure. No integration gate failed in this increment. Earlier reports retain their failed-run qualifications; these current passes do not establish that prior intermittent causes were fixed. No test deadlines, quotas, receipt or privacy assertions changed.

Reproduce with a confirmed disposable DB using [browser verification](browser-client.md#verification). Focused gate:

```sh
npx playwright test tests/browser/table-discard.spec.ts tests/browser/table-transfer.spec.ts tests/browser/table-stump.spec.ts tests/browser/table-pickup.spec.ts tests/browser/table-play.spec.ts tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

## Evidence boundaries and remaining work

The new real HTTPS/PostgreSQL case creates/join/consents/starts/deals through UI, remembers the actually authorized temporary reveal, then uses only the acting seat's own hand DOM, public turn/top and that memory to reach the first real two-seat discard through native buttons. It has a finite40-command guard and no trusted gameplay fixture/engine-backed finisher, cross-seat hand solver or fabricated reply. It checks accepted feedback and available input while cosmetic motion is paused, exact outgoing play/take/open counts, committed empty table, back/count surfaces and state-only resync without replay. Rate-policy wall advancement does not control gameplay timers.

Explicit engine/projector wire cases verify atomic play/discard, pickup-empty no-discard including automatic chains, normal/finished boundaries, fixed4/8 targets through simultaneous exits, table-center/discard-zone coordinates, back-only surfaces and resize/epoch/preference/graphics-recovery suppression. They are not persisted/authenticated scenario-reachability claims. Agent inspected deterministic midpoint screenshots `discard-4-1280.png` / `discard-8-360.png` in Playwright output directories: the discard cue is back-only, while the separate fresh public-play overlay contains only its authorized observed face.

This evidence is not human visual/keyboard/assistive-technology/native-touch/other-engine certification. Existing full matches remain functional HTML multiplayer evidence, not a polished all-raycast game. Artwork is provisional; Vite's approximately945KB minified /257KB gzip client-chunk warning remains without speculative optimization. Final assets/polish and stage-exit/manual acceptance remain pending; revision1.4 minigame decisions remain Stage11a. **Next:** separately approve bounded final-asset scope/source selection and visual acceptance approach. Stop after this increment rather than starting final assets or Stage11a automatically.
