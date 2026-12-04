# MVP-03a — 60-second penalty decision window

## Scope and data boundary

The operator explicitly waived compatibility with obsolete unreleased10-second development histories. This supersedes the [earlier compatibility proposal](../penalty-timer-compatibility/README.md); no legacy readers, dual-format support or compatibility migrations are implemented.

`applyPenaltyEvent` starts penalty timers at60000ms. The fixed rule is deterministic on current replay; recording an extra event duration is unnecessary. History archive **v2 is the sole supported format** in both full replay and snapshot-assisted restoration. This marks the rule-semantic incompatibility without changing state/cache/runtime-checkpoint/outer-frame shapes, SQL or wire intent/version. The browser accepts penalty timer remainders up to60000ms; all other timer limits remain unchanged. Existing all-answer completion, private reservations/atomic transfers, nested suspension, rollback/branch fences and recovery remain intact. MVP-03b overlay work is not included.

**Existing development v1 matches cannot recover with this code.** If needed, their match/lobby references require a separately approved reset or fresh games/lobbies. No automatic reset/conversion, account deletion, database removal or old-data rewrite was performed. No existing database/container was started or mutated. Verification uses a newly created dedicated `penky-mvp03a-test` PostgreSQL18 container and `penky_mvp03a_test` database on loopback55435, independently confirmed through SQL identity and container inspection. Its anonymous volume is retained; it is not the earlier `penky-shell-test` storage.

## Test-first changes

- Changed observable engine assertions to60000ms, accepted responses at the old10-second boundary and just before60seconds, rejection at exact expiry, and timeout refusal at60seconds: **3 failures before implementation, then6/6 passed**. Existing contribution tests retain immediate completion/no early transfer/last-card/privacy checks.
- Added current-archive/v1-rejection and60000ms replay assertions: **1 failure before archive change, then10/10 archive tests passed**. No reader for v1 remains.
- Changed client penalty wire fixtures/default/bound assertions to60000ms/60001ms: **3 failures before the penalty-only decoder bound changed**, then focused client/recovery/rollback checks passed26/26.
- Updated only obsolete penalty expiry timestamps in bot/projection fixtures; claim/reveal/withdrawal/replacement timings are unchanged. Added a56-second remainder disconnect/restart/reconnect test and strengthened penalty rollback expiry-edge checks. Real PostgreSQL verifies snapshot/full replay agreement, frozen56000ms recovery and exact subsequent expiry without rerolling randomness.

## Verification and qualifications

- `npm run check`: passed format/lint/types,589 Node passes/18 DB skips, server/client builds. Existing>500KB bundle warning remains. The first format gate failed on the expanded PostgreSQL test; targeted Prettier corrected it before the passing check. DB skips are not DB verification.
- Full `npm run test:postgres` against the new disposable database: **232 passed,2 optional skips**. The calling tool timed out after120seconds while the runner continued; its process was awaited to completion before any other mutating suite. The final log is a completed run, not the interrupted caller counted as success.
- First35-case relevant browser selection: **32 passed/3 failed** ([log](browser-first.log)). One projected fixture still advanced only10001ms. The real-case page disconnected under60001ms whole-browser timer advancement, which also advances Socket.IO heartbeat deadlines. Both local-expiry probes now advance only `performance.now` for display, tick the UI250ms and leave transport timers intact; their focused follow-up passed. No production transport fix is claimed.
- First focused follow-up: **2 passed/1 failed** ([log](browser-focused-first.log)); the repeated eight-seat claim case lost its baseline during FIFO-ballot checks. A bounded read-only wire-code probe then passed the case and logged fixed `unavailable` codes; their precise cause/timing was not established, and the temporary diagnostic was removed. No production cause or universal disconnect fix is claimed. This is retained as a failed-run qualification, not silently reclassified as timer behavior.

- Final corrected full relevant browser selection: **35/35 passed** ([log](browser-final.log)), including the real60000ms timeout, pause/private transfer, graphical/native input, claim/withdrawal/presence, rollback and2/4/8-seat cases. These include explicitly labeled projected wire fixtures and real HTTPS/PostgreSQL flows; no physical-device certification or whole-shell acceptance is claimed.
- Final current-tree `npm run check`: **589 passed/18 DB skips**, format/lint/types and both builds passed ([log](check-final.log)). Full real-DB suite [log](postgres.log):232 passes/2 optional skips. The initial Node sweep had581 passes/7 outdated penalty-fixture failures/18 DB skips before fixture corrections ([log](node-first.log)); it is not counted as a passing gate.

Focused independent read-only source/contract/test review found no issues. The reviewer ran no tests; final verification/publication remained with the main agent. Documentation link/diff checks passed. No production application/dev server, browser test runner or database writer remains active; the new test container was stopped with its volume retained, not deleted. Existing stopped containers/databases were left untouched. Earlier auth/face/flicker evidence remains bounded; this increment is not whole-shell acceptance.

## Required remaining boundary

After verified MVP-03a publication, stop. The next dependency-ready increment is separately authorized MVP-03b centered responses; Stage11 R4/R7 human/current-tree acceptance, wood/public-card/final-reveal work and later release gates remain open. No user approval of whole-shell penalty presentation is claimed.
