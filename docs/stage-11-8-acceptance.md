# Stage11.8 — committed legal stump-opening presentation

**Scope:** separately user-approved bounded stump-opening motion through the existing `TableMotion`, `GameConnection` and Playwright seams, extending [11.7](stage-11-7-acceptance.md) under [table presentation](table-presentation.md) §§6–8. Stage11/milestone D are not complete. Penalty/discard motion, final artwork and Stage11a remain outside this increment. No gameplay rule, projection, protocol/wire field, command, persistence format, dependency or new animation abstraction was introduced.

## Delivered behavior

- Existing `TableMotion` consumes one fresh legal `stump-opened` observation only after its exact contiguous committed head. `GameStream` retains a detached copy of the already validated action head locally, not a new wire field. Count-only updates cannot initiate movement; missing source/destination data skips it.
- The prior authorized own-stump handles retain the chosen old source index, including the second of two stumps when the remaining one recenters. Other viewers know only actor and public count: their explanation starts at that seat's stump-zone center, never a guessed hidden side/card identity. The committed baseline must confirm the observed removal and the owner's hand arrival.
- The established overlay travels for220ms, using ease-out transforms from old own slot/opponent stump zone to that seat's hand zone or own HTML tray. Only the owner sees the authorized face. Opponent observations have `card:null`; opponent overlays have the common back without face text, suit or card handle. Scaled text/geometry and pointer-transparent, `aria-hidden` treatment reuse existing patterns.
- Ownership/input/receipts update immediately, independent of motion completion. Same-head publications, acknowledgments, state-only resync, skipped observations and renderer recovery never replay it. New actions supersede it. Existing suspension/procedure, rollback/epoch/route, disconnect/uncertainty, unavailable/hidden, resize/preference and teardown cancellation apply; reduced motion omits travel. No callback sends a command or changes a disclosure deadline.
- Illegal peeks never enter the motion lane, flip or move a stump. D002 remains the existing actor-only dismissible notice, penalty-bound lifetime and reset/no-replay behavior. Deliberate native/raycast/keyboard input and accepted-violation versus technical-rejection feedback remain unchanged.

Implementation: `src/client/table-motion.ts`, `game-stream.ts`, `table-scene.ts`, `TablePresentation.tsx`, `style.css`. [Browser contract](browser-client.md#legal-stump-opening-motion--118) owns shipped interfaces/lifecycle.

## TDD and independent review

The first connection-seam test failed because a legal opening produced no committed motion. The minimal exact-head/old-own-slot path made it pass. The first browser test then failed because the existing renderer had no null-face opponent opening path; the source-zone path and owner/back rendering resolved it. No assertion was weakened.

Two new connection tests cover chosen old slot/exact action-head binding, action/state gap, immediate acknowledgment independence, one-time consumption and opponent-null visibility, plus pause, disconnect, uncertainty, rollback, procedure, new epoch, head jumps, unavailable/recovery, unchanged destination counts and state-only count differences. Five browser cases cover legal off-turn opening, private payload/rendered surface boundaries, committed ownership/enabled input during paused motion, old-second-slot coordinates, no replay, interruption/recovery and scaled4/8-seat geometry. The fifth case uses real HTTPS/PostgreSQL illegal peeking to verify D002 and absence of motion.

Independent read-only review against `2382c9e` found **no issues** and returned OK with notes, subject to parent gates. It checked source identity/zone selection, exact commit binding, owner-only face/opponent back, shared lifecycle and illegal-peek exclusion. Its coverage notes preserve the fixture-versus-real distinction below. The reviewer ran no mutating runners; no production changes followed review.

## Executed verification

All mutating runners were serial against task-created isolated PostgreSQL18 tmpfs container `penky-118-test`, database `penky_118_test`, loopback55438. No shared/valuable database was used. The container had zero other sessions at cleanup and was removed after verification.

| Check | Result |
| --- | --- |
| Final `npm run check` | **566 Node tests passed, 9 DB skips**; format/lint/server+client types/both builds passed without DB configuration. |
| New opening browser cases | **5/5 passed**. Four explicitly engine/projector scenarios; one real HTTPS/PostgreSQL illegal-peek flow. |
| Focused presentation/input/resource gate | **49/49 passed**,6.0min. |
| Initial full Chromium browser gate | **133 passed, 1 failed**,25.1min: existing8-seat dealing case exceeded its unchanged30s budget; not counted as a pass. |
| Unchanged isolated8-seat dealing rerun | **1/1 passed**,28.3s test time. |
| Final full Chromium HTTPS/PostgreSQL browser gate | **134/134 passed**,27.2min; includes UI-completed2/4/8-seat matches and all new cases. No outer timeout/interrupted run. |
| Initial dedicated PostgreSQL gate | **217 passed, 2 failed, 2 optional skips**; one child failure plus its parent suite failure, detailed below. Not counted as a pass. |
| Unchanged full dedicated PostgreSQL rerun | **219 passed, 2 optional capacity skips**. |
| Independent review | No issues; executed checks remain parent-owned. |

### Failed-run qualifications

The first full browser run's existing `dealing.spec.ts`8-seat case reached its final reload/reconnect stage before exceeding the30s per-test budget. Cleanup then reported a missing browser context. The runner exited; process inspection showed no remaining test Node workload, and the disposable DB had zero other sessions before the unchanged isolated/full reruns. The isolated case and final full gate passed without timeout/configuration/assertion changes. Timing variability remains a qualification, not a claimed fixed production defect.

The first PostgreSQL run failed in existing `transport.postgres.test.ts` case “lobby membership never grants spectator access to an old or pre-creation-rollback match.” Its trusted `finishHosted`/`finishMatch` setup driver received `rejected` where it asserted `accepted`, before the spectator-authorization assertions. The diagnostic did not establish the rejection code/root cause. The runner exited and the DB had zero other sessions before an unchanged full rerun passed, including that case. No server/driver/timeout/assertion changes were made; the transient cause remains unconfirmed. Preserve this qualification rather than presenting only the clean rerun.

Browser logs also included socket-close teardown diagnostics and the deliberately tested WebGL initialization failure. No privacy checks, delivery quotas, receipt requirements or test deadlines were relaxed. Earlier reports retain their own failed-run history.

Reproduce with a confirmed disposable DB using [browser verification](browser-client.md#verification). Focused gate:

```sh
npx playwright test tests/browser/table-stump.spec.ts tests/browser/table-pickup.spec.ts tests/browser/table-play.spec.ts tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

## Evidence boundaries and remaining work

Legal-opening motion is tested through explicit engine/projector wire scenarios after real lobby bootstrap, not a new claim of authenticated/persisted legal-opening motion inspection from an initial deal. The full suite still completes real UI matches with legal stump commands. The new real HTTPS/PostgreSQL case manually deals, waits for the real reveal, deliberately uses a closed stump while holding cards, verifies accepted violation/private D002 notice and unchanged stump count with no movement, dismisses it and resyncs without replay. It checks exactly one outgoing stump command. No trusted state injection is presented as real backend reachability evidence.

Agent inspected deterministic midpoint screenshots `stump-4-1280.png` / `stump-8-360.png` in Playwright output directories: only the authorized owner face travels at4-seat desktop and8-seat360px portrait. Tests assert the original second-slot source rather than final recentered geometry and contained face text. This is not human visual/keyboard/assistive-technology/native-touch/other-engine certification. Full matches prove preserved functional HTML multiplayer, not a polished all-raycast game.

Artwork is provisional; Vite's approximately943KB minified /257KB gzip client-chunk warning remains without speculative optimization. Penalty/discard motion, final assets and stage-exit/manual acceptance remain pending. Revision1.4 minigame decisions remain Stage11a. **Next:** separately scope/authorize bounded penalty-transfer motion; stop after this increment.
