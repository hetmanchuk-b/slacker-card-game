# R4/R7 — final MVP technical campaign and human boundary

**Stage11/R4/R7 closed for the approved MVP scope.** Following publication of `847fa53`, the user explicitly approved human whole-shell acceptance and requested formal closure; [D014](../../../open-decisions.md#stage11-whole-shell-acceptance-and-stage12-planning) records that decision. The technical evidence below is retained unchanged. The user authorized the remaining R4/R7 acceptance work after the localized queued-age correction at `9be7d2f`. That technical campaign authorized no Stage12 execution, new feature, transport optimization or reopening of accepted presentation increments. The subsequent closure request authorizes Stage12 planning only.

## Reconciliation and reused evidence

The owning [Stage11 requirements](../../../stages/stage-11.md) and [shared checklist](../../../stages/completion-gates.md) remain authoritative. Historical failed runs are retained, not retroactively converted to passes.

| Requirement | Reused evidence and remaining boundary |
| --- | --- |
| MVP-01 automatic entry | [Entry evidence](../automatic-entry/README.md); current full browser campaign includes connection/start/retry/reconnect coverage. Authority remains server-owned. |
| MVP-02 name/PIN | [Server](../player-auth-server/README.md), [client](../player-auth-client/README.md) and [human corrections](../player-auth-client/human-corrections/README.md); corrected UI human-accepted at `613a474`. No recovery/account expansion. |
| MVP-03 penalty | [60000ms/current-format recovery](../penalty-60s/README.md), [centered response](../penalty-centered/README.md), human-accepted at `3b0db58`. Historical49/50 remains a failed broad run, not erased by later evidence. |
| Claim-delivery prerequisite | [Approved delivered correction](../delivery-budget/correction/README.md):5000ms queued age,2000ms receipts, unchanged caps/security/durability. Retain focused17-leaf transport, probe-free2/4/8 voting and bounded live-drain evidence; no renewed capacity/latency claims. |
| MVP-04/05/06 | [Public placement](../public-placement/README.md), [existing wood](../wood-treatment/README.md), [final reveal](../final-card-reveal/README.md); bounded human approvals retained. No replacement artwork or new visual work. |
| R2/R3 accessibility/input/layout/resources | [R2 reconciliation](../r2-acceptance.md), [compact keyboard](../keyboard-compact/README.md) and existing table/shell suites. Large hands and late states may use labelled engine/projector fixtures; automated keyboard/CDP emulation is not human/native-touch/AT certification. |
| Whole-shell acceptance | Explicitly approved by the user following `847fa53`; the earlier pending acceptance boundary is closed, without inventing per-row session results or deployed release acceptance. |

## Fresh gates and confirmed findings

| Gate | Actual result |
| --- | --- |
| [Initial full browser campaign](browser-initial.log) | **221 passed /7 failed**,228 tests,45.8min, one worker/no retries. All seven failures are the stale test expectations described below, not a clean full gate. |
| [Standalone PostgreSQL](postgres.log) | **233 passes /2 optional capacity skips**, no failures/cancellation; real persistence/lobby/auth/host/transport/external-match suites,215.4s. Skips: ten sequential mixed8 matches and two concurrent complete mixed8 matches; not MVP requirements or passed capacity evidence. |
| [Final repository check](check-final.log) | **591 passes /18 explicit DB skips**, format/lint/types and both builds passed. DB skips are covered separately only where the real PostgreSQL gate actually ran. Existing>500KB bundle warning remains. |
| [Affected browser follow-up](browser-follow-up.log) | **15 passed /1 failed**, all16 tests in `acceptance.spec.ts`, `play.spec.ts`, `drag.spec.ts`,11.7min. Actual native full2/4/8-seat matches passed including privacy/resync checks. One later stale scrolling assertion became reachable after the reason-text correction; qualification below. |
| [Intermediate full drag suite](drag-intermediate.log) | **5 passed /1 failed**; corrected touch/panel scrolling passed, but the real hand-drag baseline sampled0 and expected−1 after a successful16→15 play. Not a passing gate. |
| [Final full drag suite](drag-final.log) | **6/6 passed**,47.3s, one worker/no retries; current atomic baseline and panel-scroll assertions retained. |

**Composite current-production browser coverage:228 unique leaves passed** =212 unchanged-suite passes from the full campaign +10 acceptance/play passes from the16-case follow-up +6 final drag passes. No production, shared fixture/helper, configuration, dependency or timeout change occurred. The three changed suites are fully covered after their last respective changes. This is **not a single clean228-test run**, and neither failed follow-up is counted as clean. Reuse of this unchanged evidence, rather than another45.8-minute full repetition, was independently reviewed. No unresolved confirmed production MVP blocker was found.

Runs use Node26.13.1, existing Playwright Chromium and task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440. Container identity, binding, volume and zero other database clients were confirmed before runners. All mutating runners were serialized and allowed to settle; final SQL again showed zero other clients. The container was stopped, volume retained; no task app/test/DB writer remains. No unrelated database/account/match was reset or deleted.

The initial full browser run exposed a stale strict privacy key assertion in `acceptance.spec.ts`: public participants now have the approved `name` field. All three2/4/8-seat full matches reached this final assertion before failing. The test-only correction preserves exact key allowlisting and additionally compares every participant name against that participant's registered-player DOM identity. It does not remove privacy assertions, modify gameplay/fixtures, change deadlines or alter production code. Four further failures in `play.spec.ts`/`drag.spec.ts` expected obsolete hyphenated reason codes in the penalty UI. The test expectations now require the exact approved human-readable `Reason: ….` text instead, retaining reason-specific assertions and every interaction/privacy check. No penalty implementation changes. The16-case follow-up then exposed an additional obsolete assumption in the same touch case: it expected document scrolling at a fixed coordinate, while the approved fullscreen shell scrolls the native Controls panel. The test now swipes within the current panel's padding, outside card sources, requires actual panel `scrollTop > 0` and separately requires document `scrollY === 0`; horizontal-overflow and command-count checks remain. No production scrolling/input change or timeout increase. The next full6-case drag run passed that touch case but failed another hand-drag test with an impossible expected hand count of−1 versus actual15. The artifact establishes a zero sampled baseline followed by16→15 cards; native-subtree replacement around resync/resize is a code-supported diagnosis, **not an independently observed cause**. The test now samples source label and its containing hand count atomically from one attached DOM frame after enabled-source readiness and explicitly requires a positive initial count; the unchanged one-card decrease/public play/exact-single-command assertions remain. This corrects inconsistent test-baseline sampling, not production dragging. All failed outputs are retained separately.

### Evidence limits

- Full-match `acceptance.spec.ts` uses actual native UI/HTTPS/PostgreSQL decisions and the opt-in retained-Chat test UI. It is not a full-match demonstration of the default no-Chat graphical shell. Default no-Chat graphical/native/disconnected views have separate `chat-exclusion.spec.ts` coverage.
- `successor-real.spec.ts` uses Node-driven finished-match preconditions before UI successor consent/start/retry/race checks. Result variants and several late-game/large-hand cases use explicitly labelled engine/projector wire fixtures.
- The historical49/50 gate and earlier native-discard/bootstrap failures retain their original qualifications. A new passing gate establishes current bounded evidence, not universal capacity or a diagnosis of every prior intermittent failure.
- Physical devices/private-LAN HTTPS, native virtual keyboard/touch, AT, other engines and fleet/capacity work remain deferred or unavailable, not passed. Root-text200% and viewport reduction are not native browser zoom/OS keyboard verification. The existing bundle-size warning is not optimized in this increment.

## Fresh durable browser captures

Copied outside disposable test output from the full campaign; no production changes occurred during or after it. These are technical artifacts, not human approval or a fresh art redesign. Dealing/reveal/motion frames are not guaranteed asset/motion-idle; a transient text reveal fallback or travelling duplicate card is not itself evidence of a defect.

- Real UI-dealt **retained-Chat test UI**: [4-seat](captures/running-4.png), [8-seat](captures/running-8.png), [8-seat narrow](captures/running-mobile-8.png), [4-seat Chat panel](captures/running-chat-4.png). The Chat panel is historical opt-in regression coverage, **not the player MVP UI**.
- Real default no-Chat running match: [desktop](captures/no-chat-match-1440.png), [360px](captures/no-chat-match-360.png); these captures are during dealing.
- Real ordinary play from the continuity suite: [desktop](captures/settled-play-1440.png), [360px](captures/settled-play-360.png), potentially during committed motion.
- Labelled projected35-card setup: [narrow hand/scroll controls](captures/running-large-hand.png), not naturally accumulated gameplay or an interactive human fixture.

Main-agent pixel inspection of4/8 desktop, narrow, panel, large-hand and ordinary-play captures found no concrete new MVP-blocking visual regression. Automated input/geometry/resource assertions and scoped visual evidence remain distinct from the subsequent explicit human acceptance decision below.

<a id="human-whole-shell-acceptance-checklist--pending"></a>

## Human whole-shell acceptance — approved

**Decision:** the user explicitly approved the whole Stage11 shell following candidate `847fa53` and instructed formal closure. This closes the earlier pending R2/whole-shell acceptance/setup requests as Stage11 exit blockers. No new browser/device/viewport or individual keyboard/35–36-card session report was supplied; these are not retroactively claimed as executed observations. The previously proposed checklist below is retained for provenance, not a remaining acceptance demand. Its unchecked task rows mean no separately itemized human results were supplied, **not that Stage11 remains open**. Physical-device/LAN/AT/other-engine limitations and all technical/fixture qualifications remain unchanged; Stage12 deployed playtesting is still required.

Original proposed observation protocol: record reviewer/date, candidate commit, OS/browser/version, viewport/zoom and real-game versus labelled fixture setup. Mark each row pass/fail/unavailable and describe any defect; screenshots alone do not establish interaction acceptance. Use private test data and the existing local launcher; do not expose fixtures or disable global TLS verification.

- [ ] **Room and entry:** register/sign in as needed; create/share/join, agree terms and explicitly start. Connected participants enter the running shell automatically; restore/recovery controls and status are understandable. No player-facing Chat.
- [ ] **Ordinary play and coherence:** play deliberately from the graphical hand/deck/stumps, use panels and return. Readable state/cards, natural targets, comfortable full-screen wood/HUD/panels and no disruptive flicker; one deliberate activation produces one result. Preserve existing bounded face/wood/reveal/penalty approvals unless a concrete regression appears.
- [ ] **Keyboard:** Tab/Shift+Tab through hand and deck/stump sources; focus and labels remain visible, navigation sends no move, Enter/Space activates exactly once. Deliberate illegal own-stump peek remains available without confirmation, owner-only and dismissible.
- [ ] **Large hand/narrow/short:** in an explicitly labelled35/36-card setup, reach first/middle/last cards with earlier/later controls and sequential keyboard focus; no hidden overflow or accidental play. Current automated fixtures are not an interactive launcher. If real play/existing approved tooling cannot supply this human setup, record unavailable and agree the setup rather than inventing a debug endpoint or silently waiving it. Physical touch remains deferred.
- [ ] **Procedures:** reach claims/withdrawal/penalty from the actual shell panels. Offender/reason/countdown and contribution/Reject/waiting states are clear; hand and private-peek dismissal remain reachable; another participant sees no private choice or face.
- [ ] **Recovery and fallback:** ordinary disconnect/rejoin and resync leave current private state without duplicate action or replayed disclosure. Check native Controls/HTML fallback with graphics unavailable using an agreed local setup, then graphical recovery without replayed input. Record the method and unavailable coverage.
- [ ] **Results/successor:** results are understandable and the existing next-match consent/start flow is reachable. Distinguish human observations from automated full matches and Node-precondition successor evidence; deployment multiplayer certification belongs to separately authorized Stage12.
- [x] **Explicit decision:** the user approved whole-shell acceptance and Stage11 closure following `847fa53`. Stage12 planning is requested; implementation/deployment/release remain separately gated.

## Review and stopping boundary

Independent read-only acceptance-gap and focused test/diff reviews found no confirmed code issues. The stale completion-gate approval demand was corrected; fixture/Chat/successor limits and human R2 setup/observations remain explicit. Review approved the exact public-name checks, reason-specific wording, panel-relative scrolling, positive atomic hand baseline and unchanged-suite evidence reuse, conditional on final results. The review qualification distinguishing an observed zero baseline from its code-supported cause is incorporated above. The reviewer ran no tests; final6/6 drag and fresh repository checks were executed by the main agent.

Final independent documentation/result review found no remaining technical acceptance issue; a premature committed/pushed statement in the draft checkpoint was removed. Publication must be verified from live Git and the final agent report, not inferred from a documentation claim. The228-leaf composition was also checked by matching unique file/test titles across the retained logs. Local publication checks confirmed124 Markdown targets exist (anchors not validated), `git diff --check` passed and production/shared fixtures/configuration/dependencies were unchanged. No gameplay/coverage capability changed, so the existing rule-to-test matrix did not need new entries. Reproduction uses the confirmed disposable DB URL per [PostgreSQL safety](../../../postgres.md):

```sh
export PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55440/penky_r4_claims_test'
npm run test:browser
npm run test:postgres
env -u PENKY_TEST_DATABASE_URL npm run check
npm run test:browser -- tests/browser/acceptance.spec.ts tests/browser/play.spec.ts tests/browser/drag.spec.ts
npm run test:browser -- tests/browser/drag.spec.ts
env -u PENKY_TEST_DATABASE_URL npm run check
```

The full/first affected/intermediate drag commands above have retained failed results, not universal reproduction promises. The final passing drag command ran after the atomic baseline correction; repository checks were repeated after the last test edit. Logs retain intentional WebGL-failure and socket teardown diagnostics without inventing a universal transport diagnosis. Archived logs normalize trailing whitespace only.

The technical campaign at `847fa53` and subsequent explicit human whole-shell approval close Stage11/R4/R7 within the accepted MVP scope. No runtime/test/DB gate was repeated for the documentation-only closure. Historical failures, composite228-leaf coverage (not one clean full run), skips and observation limits remain unchanged. The only next authorized work is preparing the [Stage12 plan](../../../stages/stage-12.md); implementation, provisioning, deployment and release require separate explicit approval.
