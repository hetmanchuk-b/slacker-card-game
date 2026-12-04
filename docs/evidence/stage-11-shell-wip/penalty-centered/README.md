# MVP-03b — centered penalty notification and response

**MVP-03b visual/usability human-accepted at `3b0db58`; not Stage11 acceptance or a clean browser gate.** The [Stage11 requirement](../../../stages/stage-11.md#mvp-03--penalty-timer-then-centered-response) and [presentation contract](../../../table-presentation.md#current-required-mvp-presentation-amendment-planned) own scope. MVP-03a's60000ms rule and archive v2 are unchanged; no server, protocol, persistence, gameplay, dependency or asset changes.

## Behavior

- The existing notification region is centered horizontally in the game viewport and vertically in the free tabletop area, reserving HUD and full-size hand access. It is not a blocking dialog: no inert hand, focus trap, automatic focus movement or dismissal-as-response.
- The current authorized participant projection supplies offender seat number/name as plain text, with readable wrapping through32-character names; unnamed projections retain the seat-number fallback. Reason, undesirable-card instructions and one current countdown are prominent.
- Eligible unanswered graphical viewers get **Reject**, described explicitly as refusal. It calls the existing null-card penalty response exactly once. Native Procedures/Controls keep card selection and **Refuse contribution**. Last-card/empty-hand/stump restrictions, busy/pause/expiry fences and private reservation/atomic transfer semantics remain unchanged.
- Recipient/responded viewers see waiting/own-response feedback, never others' choices or reservations. Only donation-eligible viewers are told to click a hand card. Empty hands and protected last cards have explicit restriction text while refusal remains available.
- Primary penalty content precedes the same existing feedback/peek lifecycle in one scroll region. A normal-height sticky response row keeps Reject visible; private-peek dismissal remains scroll/focus reachable and preserves D002 clearing/no replay. Secondary feedback does not duplicate the countdown.
- At heights≤500px, the horizontally centered56px response strip docks below the hand and scrolls internally instead of covering cards. Its response row is not sticky, allowing focused controls and long content to scroll into view. Normal-height content wraps and scrolls rather than clipping controls; no scene/camera/hand redesign.

## Test-first and corrected findings

- Initial desktop/narrow observable regressions failed **2/2** on missing offender names ([red](browser-red.log)); the expanded assertions also require centered placement, literal HTML-like names, one countdown, clear undesirable-card instructions, eligible Reject and unobscured hand input.
- First implementation run: **5 passed/2 failed** ([log](browser-first.log)). The new countdown assertion incorrectly required an exact60s after fixture reloads; it now checks the exact60000ms authorized packet and a legitimately elapsed visible countdown, rather than freezing runtime clocks.
- Extended2/4/8-seat/full-name/restriction coverage: **8 passed/1 failed** ([log](browser-focused-first.log)). The added1440×360 case reproduced a partially clipped Reject button; reducing short-strip padding fixed it. Focused short-height follow-up **1/1 passed** ([log](browser-short.log)).
- Actual1280×720 screenshot inspection then found secondary feedback pushing Reject below the initial scroll area. A new real-game in-viewport assertion failed with ratio0 ([red](prominence-red.log)). Primary-content ordering, bounded wider layout, compact prompt spacing and the normal-height sticky action row fixed it. Updated penalty suite **9/9 passed** ([log](browser-penalty-followup.log)); the final broad run below includes all nine after the final spacing adjustment.

Tests retain exact existing response intents/card-null refusal, no ordinary play, no early transfer, recipient/bystander privacy, local-expiry nonauthority, reset/held-input safety, keyboard/Space/Enter, narrow CDP touch emulation, native alternatives and private-peek dismissal. Added two-/eight-seat tests verify full-name wrapping, eligible-only Reject, own-only refusal confirmation and immediate two-seat completion. The real UI-dealt HTTPS/PostgreSQL case verifies actual registered names, visible countdown/Reject, reservation, unchanged hand until all responses and final private transfer. These are not physical-device or AT certification.

## Verification — partial broad gate retained

- Fresh final `npm run check`: **589 passed/18 explicit DB skips**, format/lint/types and both builds passed ([log](check-final.log)). Existing>500KB bundle warning remains. No standalone `test:postgres`/transport-only suite was repeated for this client-only increment; real PostgreSQL/HTTPS interaction is exercised by the browser flows, not by counting the Node DB skips as passes.
- First50-case relevant browser selection: **49 passed/1 failed** ([log](browser-broad.log)); the previously recorded eight-seat queued-claim case lost its baseline during FIFO-ballot checks. A focused unchanged-case follow-up passed **1/1** ([log](claims-followup.log)), without a production change or causal diagnosis.
- Final current-tree50-case selection: **49 passed/1 failed again** ([log](browser-final.log)). All nine penalty cases and the real/projection transfer, native timeout/pause/reservation, claim-verdict, withdrawal, rollback, presence, shell accessibility/panels and graphics/resource checks passed except that same eight-seat claim case. **There is no clean final50-case gate.** The earlier focused pass does not erase the recurrence. This predates03b in [03a evidence](../penalty-60s/README.md); do not claim a universal transport fix or resolve it by weakening assertions/limits. It remains a required current-tree/R4/R7 qualification to settle before stage exit.

The broad command was:

```sh
npx playwright test tests/browser/penalty-hand.spec.ts tests/browser/penalty.spec.ts tests/browser/table-transfer.spec.ts tests/browser/claims.spec.ts tests/browser/withdrawal.spec.ts tests/browser/rollback.spec.ts tests/browser/presence.spec.ts tests/browser/game-shell.spec.ts tests/browser/shell-accessibility.spec.ts tests/browser/table-resources.spec.ts
```

Runs used a freshly created isolated PostgreSQL18 container `penky-mvp03b-test`, database `penky_mvp03b_test`, loopback55436; SQL identity confirmed it before tests. Existing containers/accounts/databases were not started, deleted or reset. Runners were serial; the new container is stopped with its anonymous volume retained, not erased. No app/test/DB writer remains active. Socket-ended/ECONNRESET diagnostics are retained in logs without unsupported attribution.

## Independent review and remaining acceptance

Initial focused read-only review found no issues. A bounded follow-up reviewed only the primary-content ordering, sticky action row, short-strip behavior and real visibility regression after the screenshot finding; no issues were found. Reviewers ran no tests. Main-agent final verification owns the qualified results above. Documentation links/diff checks passed.

The user explicitly approved **MVP-03b human visual and usability acceptance** at `3b0db58`. This does not upgrade either49/50 browser result to a pass. The unresolved eight-seat claim disconnect is a **potential MVP blocker requiring targeted investigation before final R4/R7 acceptance**. Do not reopen the accepted penalty implementation without regression evidence or begin a broad transport redesign. The user authorized continuing the approved increment order; MVP-04 is next. Whole-shell acceptance remains open.

## Durable captures

| Evidence | Capture |
|---|---|
| Prior sidebar/narrow layout, explicit wire scenarios | [desktop before](before-1440.png), [narrow before](before-360.png) |
| Current centered four-seat donor, mouse/narrow emulated touch | [1440×900](after-1440.png), [360×900](after-360.png) |
| Full32-character names and keyboard Reject | [two seats](name-2.png), [eight seats](name-8.png) |
| Fresh actor-only peek/dismissal; projected scenario, not replay | [360px](fresh-peek-360.png) |
| Focused Reject in short hand-safe scroll strip | [360×320](penalty-short-360.png), [800×360](penalty-short-800.png), [1440×360](penalty-short-1440.png) |
| Real UI-dealt four-seat HTTPS/PostgreSQL game with registered names | [unanswered donor](real-centered-penalty.png), [reserved donor](real-penalty-reservation.png), [recipient](real-penalty-recipient.png) |

Main-agent visual inspection confirmed legible current names/reason/countdown and exposed hand in the captured normal-height views, and reachable focused responses in the short strips. Automated/source/agent inspection is not human acceptance. Back/wood/face assets remain unchanged.
