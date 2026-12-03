# Penalty prompt and eligible hand-click response

## Approved scope

Implements only [D014's](../../../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) penalty presentation/input request, based on `ddc1b10`: slightly dim the background, show a contribution prompt and let an eligible donor deliberately activate an own-hand card using the existing penalty response. No rule, authority, identity, protocol, persistence, artwork or dependency change. Face/flicker acceptance and Chat exclusion remain intact; broader visual/stage acceptance is not claimed.

- `GameConnectionView` derives contribution availability from the live observing view, busy state, unpaused penalty/current game, positive projected local remainder, eligible seat membership, unanswered own response and at least two own hand cards. The existing `respondToPenalty` independently validates the current scope/hand/deadline before sending the original `penalty-response` intent.
- `TablePresentation` separates hand availability from ordinary move availability. Current painted own-hand click/Space/Enter routes to contribution during a penalty; deck/stump and ordinary play stay blocked. Existing opaque handles, frontmost hit testing, shared contact/gesture cancellation and fresh-painted-frame fences remain. No automatic contribution, optimistic ownership movement or new drag-donation path is introduced.
- One `PenaltyView` appears in a named nonmodal prompt when the graphical table has no selected panel. Eligible unanswered donors get hand-click instructions/refusal; recipient/responded viewers get waiting text. Opening Procedures/native fallback retains the original required select/explicit submit/refusal. Cards remain reserved in donors' hands until authoritative completion; last-card/empty-hand/closed-stump restrictions, silence-as-refusal and server timers remain unchanged.
- The pointer-transparent background gradient leaves the foreground hand undimmed. Wide prompts use the side column; narrow prompts stay above the hand; short layouts use a scrollable footer. No focus trap or modal backdrop blocks the required hand input. The existing single current feedback surface shares the prompt scroll area, preserving fresh private-peek dismissal/lifetime and rollback/native-panel routing without another observation cache.

## TDD and confirmed corrections

1. Initial two desktop/narrow tests failed because no prompt existed. Minimal integration made the actual own-hand response path pass. An intervening test-only type/runtime error referenced decoded `view.penalty` on a wire `LiveGameView`; using its actual `view.procedure.timer.id` fixed the test. No protocol changed.
2. Independent review found **P1: narrow prompt obscured the fresh one-shot private peek/dismissal**. A new actual opening-action test reproduced a failed dismissal hit test. Moving the existing feedback into the same scroll area and suppressing its outside copy fixes it without extending/replaying the disclosure. The regression checks unobscured dismissal and no refresh replay; its capture waits for the current painted baseline.
3. Actual screenshot inspection found dark-page instruction contrast inherited from light-page `.quiet`: rendered contrast test failed at **2.33897:1**. Reusing the existing active-panel quiet color fixes it; both desktop/narrow tests require at least4.5:1. Source-only review accepted this correction.
4. Broad affected run: **101/102 passed**. Existing native penalty timeout test failed a strict page-wide `procedure-time` selector because attention and penalty details both display that status. Source inspection confirmed both statuses already existed in `HEAD`. The four pause/frozen/remainder/expiry assertions now target the penalty-procedure timer; none was weakened. Final focused checks pass. No clean final102-case rerun is claimed.
5. Screenshot inspection also identified misleading click instructions for recipient/already-responded viewers. A test reproduced that copy error; the small conditional now shows waiting text. The added assertions and final10-case penalty batch pass. An initial attempt at this red test encountered the already-stopped disposable DB, not a product failure; the same confirmed test container was restarted before the actual red/green run. Final stop succeeded.

## Executed verification

Node26.13.1/npm12.2.2; serial isolated Chromium/HTTPS/PostgreSQL18 runners. Before use, inspection reconfirmed known disposable `penky-shell-test`, loopback127.0.0.1:55434, fixture credentials, `_test` DB and anonymous data volume. Inherited volume/tmpfs qualification remains: stopping does not prove erasure. No unrelated container/database was used or removed. Final status:Exited(0).

```sh
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/table-*.spec.ts tests/browser/penalty-hand.spec.ts tests/browser/penalty.spec.ts tests/browser/game-shell.spec.ts tests/browser/chat-exclusion.spec.ts
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/penalty-hand.spec.ts tests/browser/penalty.spec.ts tests/browser/game-shell.spec.ts tests/browser/shell-accessibility.spec.ts
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/penalty-hand.spec.ts tests/browser/penalty.spec.ts
npm run check
git diff --check
```

- Broad selection:101/102 after the P1 fix, before final contrast/copy/timer-selector corrections. All78 existing table cases passed, including ordinary input/continuity, authorized motion/privacy, large-hand/keyboard/touch, graphics recovery/resource/idle and current Chat exclusion. Existing `game-shell` tests use the explicitly labelled legacy Chat composition; these are not default-MVP Chat UI acceptance.
- Focused closure:22/22 after contrast/selector corrections (new penalty7, native penalty3, shell10 and panel contrast/accessibility2). Final copy/capture-readiness update then passed all10 penalty/native cases. New tests include desktop click, narrow CDP-emulated touch, keyboard, exact opaque/procedure binding and single response, no ordinary play/early transfer, recipient/bystander privacy, last-card-with-stumps/empty hand, explicit refusal, same-head/epoch held-contact cancellation, pause/local expiry, actual fresh-peek dismissal/no replay, and short320/360px-height focus/refusal access.
- The new real HTTPS/PG case deals through the UI, triggers an illegal own peek and reserves through the actual graphical hand before two refusals complete the transfer. No state injection there. Other new arranged edge cases use explicit engine/projector fixtures after real guest bootstrap. Emulated touch/viewports are not physical-device certification.
- Fresh final `npm run check` passed formatting/lint, both typechecks,579 Node tests/9 explicit DB-environment skips and both builds. No DB URL was supplied to that command; actual DB coverage is from browser runs above. Client JS1065.27KB/gzip267.89KB retains the existing>500KB warning. No new performance claim/optimization.
- Independent source review's P1 is fixed test-first. Focused follow-ups found no remaining issues in feedback placement, contrast, unchanged timer assertions or final prompt wording. Reviewers executed no runners; all executed checks above belong to the parent.

## Retained actual-browser evidence

- [Desktop donor](penalty-hand-1440.png), [narrow donor](penalty-hand-360.png): explicitly projected penalty after real guest bootstrap, current approved faces, readable prompt and accessible own hand.
- [Fresh narrow private peek](penalty-fresh-peek-360.png): real opening action against an explicit projected checkpoint, unobscured one-shot dismissal, not replayed baseline data.
- [Real reservation](real-penalty-reservation.png): UI-dealt HTTPS/PG penalty, reserved own card remains in hand before completion.
- [360×320](penalty-short-360.png), [800×360](penalty-short-800.png): keyboard-focused explicit refusal in the short scrollable prompt; tests also verify full-size hand focus is not covered and no focus/navigation command is sent.

## Remaining boundary

Human penalty-prompt/hand-interaction approval and broader wood/coherence/room/whole-shell acceptance remain pending. No R4/R7/release, whole-browser/bootstrap/full-match/successor, standalone destructive PostgreSQL, deployment/recovery or real manual multiplayer gate is newly closed. Prior failed-run qualifications remain in their owning reports. Next dependency-ready work: bounded coherent-shell acceptance reconciliation, human running-game review and the remaining applicable critical browser/real-PostgreSQL gates. Do not integrate unapproved back/wood, invent further polish, start Stage11a/12 or mark Stage11 complete. Stop after publication.
