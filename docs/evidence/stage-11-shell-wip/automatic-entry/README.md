# MVP-01 — automatic match entry

## Scope and behavior

The user approved the revised Stage11 order and implementation of **MVP-01 only**, followed by verification/review/publication and a stop. All already-connected participants now enter a successfully host-started match without manually pressing Resync Game or another confirmation. Acceptance/host start remain explicit; manual resync/reconnect remain recovery mechanisms. No gameplay, identity, protocol DTO, dependency, persistence, replay or presentation implementation changed.

`src/server/transport.ts` previously attached pre-match peers but returned before registering a host observer when no match was assigned. It now preserves the fixed no-baseline `unavailable` reply **before** registering the existing lobby-scoped `subscribeCommittedCapture` observer. A successful committed start binds its state-only baseline automatically. Failed starts publish no invented game; duplicate start receipts do not become assignment authority.

Existing emission-time non-refreshing authentication, current-game/actual-roster checks, viewer-specific projection, registration/watch/generation cancellation, capture ownership/quotas, ordered-or-reset stream and immediate receipt handling remain in use. Assigned-game resync retains its exact-game precheck. The host's existing successful-ack reconnect/resync and explicit original-intent retry behavior are unchanged; other participants need no additional request.

## TDD and coverage

- Modified the real two-browser connection test first: remove the nonowner's manual resync and require the same authoritative game/observing state. **Red:** the nonowner's `game-id` never appeared (5-second assertion timeout). **Green:** the same case passed after the server-only change.
- Extended existing real TLS/PostgreSQL2/4/8-seat tests to require automatic seat-private, action-free initial baselines before any recovery resync, retaining canonical concurrent/duplicate starts, wrong-owner denial, changed-intent rejection, host recovery and original receipt retry. Added a pre-match revoked subscriber case: successful host start does not deliver state/actions to that recipient, and its reconnect is denied.
- Extended real browser lost-host-ack and not-ready cases: connected nonowners enter after a committed start even if the host loses its acknowledgment; rejected starts/later consent do not automatically retry or fabricate assignment. Deliberate original retry then enters everyone.
- Shared `tests/browser/dealing-helpers.ts` now waits for all automatic baselines, matching game/version and Running after the host's acknowledgment-driven reconnect. It no longer manufactures a normal-start member resync. The eight-seat bounded-receipt-latency test separately retains all seven explicit recovery resyncs, pause/resume/current-version checks for every viewer, unchanged400ms receipt delay, no gameplay commands and final two resync intents per seat. It additionally proves initial resync counts `[2,1,1,1,1,1,1,1]` (host ack reconnect only).
- Presence test navigation explicitly selects the existing native Controls in its newly opened tab before testing Disconnect. No presence, pause/remainder,30-second eligibility, vote or human-handback assertion was removed or relaxed.

## Executed verification

Environment: Node26.13.1/npm12.2.2, isolated loopback PostgreSQL18 container `penky-shell-test`, DB `penky_shell_test`, port55434. Container fixture credentials/loopback mapping and named test DB were rechecked; no competing client connections existed before runners. This is confirmed disposable test storage; its anonymous volume is retained on stop, not erased. Independent mutating runners were serial.

1. Initial browser TDD:1 expected failure, then1 pass after production change.
2. `PENKY_TEST_DATABASE_URL=... node --test src/server/transport.postgres.test.ts`: **118 passed,0 failed/skipped**. Full existing transport suite includes privacy, actual old-roster/pre-creation denial, late auth/revocation/cancellation, bounded delivery/capture/receipts, failed durable starts/commands, atomic successors, restart/recovery and duplicate behavior.
3. Initial23-case browser selection (connection, agreements, presence, successor and bootstrap): caller timed out at300seconds. Log recorded17 successes and3 case timeouts; remaining cases had no completed result. Normal-start helper still waited for now-hidden Resync Game controls after automatic entry. Remaining runner/worker/headless-child processes were explicitly terminated; DB client count returned to0 before further work. **Not a passing or complete gate.**
4. After bootstrap helper correction: the eight-seat receipt-latency case passed1/1.
5. Broad106-case browser selection (same five suites, bootstrap diagnostics and all78 table cases): final runner report **94 passed,4 failed,8 did not run**. The caller's900-second deadline elapsed near completion; a subsequent inspection found the completed report, no remaining runner and0 DB clients. One presence test timed out; later resource test reported `Target crashed`, and stump/transfer workers exited with Windows code3221225794. No clean106-case gate is claimed and the worker crash root cause is not established. Passing cases include all6 connection cases,11 agreement cases, bootstrap+5 diagnostics, both real successor cases, other2 presence cases and67 table cases.
6. A focused API-debug run reproduced the presence timeout: it waited for the newly opened graphical tab's hidden Disconnect Game button after nested withdrawal started. Selecting native Controls fixes test navigation only. This diagnostic run failed; it is not a production/recovery pass. No debug log, cookie, payload archive or trace is committed.
7. After that navigation fix, fresh focused selection of the presence case and resource/stump/transfer suites: **12/12 passed**, including every failed/unrun broad-case slot. This settles the selected cases but is **not a clean rerun of all106**. Actual real-server UI flows and explicit engine/projector arrangements retain their existing distinctions; passing a fixture does not certify a full UI match.
8. Final `env -u PENKY_TEST_DATABASE_URL npm run check`: formatting/lint/server+client types, **579 Node passes/9 explicit DB skips**, server/client builds passed. Real DB verification is step2 and the real browser suites above, not those skips. Unchanged browser chunk1065.27KB/gzip267.89KB retains the>500KB warning; no optimization undertaken.

Relevant reproduction commands (use only confirmed disposable DB, serially):

```sh
PENKY_TEST_DATABASE_URL='<confirmed disposable DB>' node --test src/server/transport.postgres.test.ts
PENKY_TEST_DATABASE_URL='<confirmed disposable DB>' npx playwright test tests/browser/game-connection.spec.ts tests/browser/lobby-agreements.spec.ts tests/browser/presence.spec.ts tests/browser/successor-real.spec.ts tests/browser/bootstrap-readiness.spec.ts tests/browser/bootstrap-diagnostics.spec.ts 'table-'
PENKY_TEST_DATABASE_URL='<confirmed disposable DB>' npx playwright test tests/browser/presence.spec.ts tests/browser/table-resources.spec.ts tests/browser/table-stump.spec.ts tests/browser/table-transfer.spec.ts -g 'real multiple tabs|partial graphics|opening|stump|donations|transfer|reservations'
env -u PENKY_TEST_DATABASE_URL npm run check
```

## Review and acceptance limits

Focused independent read-only implementation review found no issues: existing registration fences/cleanup, fresh authorization/actual-roster checks and state-only baselines remain intact. Read-only follow-up review of the helper/native-tab navigation and documentation also found no issues: convergence, seven recovery resyncs, latency/command-count assertions, qualified results and MVP-02a approval boundary remain intact. Reviewers ran no tests/DB/browser checks. Final `git diff --check`,187 local link paths and8 added heading links passed.

No new art/wood/face/flicker evaluation or human visual acceptance is claimed. Existing prior failed-run/fixture/emulated-device qualifications remain in their owning reports. No standalone all-PostgreSQL/full-browser/full-manual-match/release gate was newly executed. Stage11/R4/R7 remain incomplete; **MVP-02a minimal identity/security decisions are next**, not automatic identity implementation, Stage11a or deployment.
