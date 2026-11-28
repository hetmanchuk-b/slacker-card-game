# Architecture and transport migration evidence

**Class: historical evidence, not current implementation instructions.** Owner: original migration checkpoints, superseded scopes/quotas, causes, alternatives and recorded verification from commit `9de7104`. Current contracts live in [architecture](../architecture.md), [runtime](../runtime.md), [host](../game-host.md), [transport](../transport.md) and the [approved capture ADR](../transport-capture-adr.md). [Stage10 acceptance](../stage-10-acceptance.md) owns final adopted defaults and acceptance; historical candidate limits below are not current configuration. Do not reopen closed investigations without concrete regression evidence.

## Superseded global implementation scope

Source: `docs/architecture.md` lines193–196 at `9de7104`; preserved except relative-link rebasing.

## Current implementation scope

The engine and serialized runtime are executable: scheduling, connection suspension, replacement control, and checkpoint recovery now drive the existing game/claim procedures. In-memory branch history and trusted owner rollback are also executable, including pre-action timer rebasing and branch invalidation. PostgreSQL persistence and durable rollback/recovery are executable. Retained lobby chat and atomic actual-next-match transitions are also implemented. Baseline, scoped live/action and metadata-only owner-history projections are implemented as described above, together with server-private committed runtime subscriptions. Bounded authenticated committed live/action delivery is implemented separately as described below; the server agreements/acceptance workflow is now implemented separately below, while its browser UI remains incomplete. External intent validation and safe envelope libraries are implemented as described above. Durable guest credential/membership libraries are implemented as described above. The durable local host/registry is implemented as described above. The bounded HTTPS/Socket.IO session/presence/resync slice is integrated as described above. The bounded gameplay routing/acknowledgment slice is also integrated as described above. Stage 8.10 adds bounded live/action publication. Stage 8.11 adds authoritative claim submission through the approved queued `dispatchClaim`/host `submitClaim` seam. Stage 8.12 adds authenticated current-match owner-history/rollback routing and an approved metadata-only rollback-notice envelope. Stage 8.13 adds authenticated retained-chat post/history request-response routing. Stage 8.14 adds canonical owner-authorized start routing. Stage 8.15 adds bounded authenticated HTTP lobby admission and canonical creation mapping. Stage 8.18 adds durable lobby agreements/acceptance as described below; its UI, reliable delivery, bot decisions and browser rendering remain later work. See `docs/history.md`. Stage 9.1 adds the bounded browser creation shell below; no externally playable multiplayer game is claimed.



## Shared capture migration checkpoints

Source: `docs/transport-capture-adr.md` lines5–30 at `9de7104`; preserved except relative-link rebasing.

## Verified migration progress

**Increment1 complete:** additive server-private `GameRuntime.subscribeCommittedCapture` supplies serialized action-free baselines and ordered committed updates. Each update is cloned once into an owned graph, transitively frozen, and shared only among new-seam listeners. Existing `read`/`subscribe` isolation remains unchanged. Nine new regressions cover mutation, registration across queued command/timeout/same-head control/rollback commits, failed commits, listener failures, unsubscribe/disposal and no replay of private observations. Independent review approved.

Verification against the committed baseline plus increment1: normal `npm run check`534pass/nine DBskips; disposable PostgreSQL-enabled733pass/no skips, including format/lint/types/build. The two unfinished10.9 test drafts were excluded temporarily and restored byte-for-byte. No browser, fanout, resource-accounting or capacity claim; freezing cost remains unmeasured. Increment2 is recorded below.

**Increment2 complete:** each live host entry owns one runtime immutable-capture subscription. The additive host `subscribeCommittedCapture` fans out frozen publication/rollback/lifecycle envelopes; transport queues reference those shared captures. Legacy host `subscribe` still clones notices per observer. Late registration is ordered through the runtime queue and constructs an action-free baseline from the latest owned capture; same-head controls remain separate publications. Release stops the owner, clears its latest capture and invalidates observers before disposal. Owner-callback failures reach matching-epoch observer reporters; one reporter cannot suppress another.

Final focused host35/35 and transport108/108 passed. Parent committed-baseline-plus-increment gates: normal534pass/nine DBskips; disposable PostgreSQL-enabled736pass/no skips, including format/lint/types/build. Inherited acceptance/browser drafts were excluded and restored byte-for-byte. Independent review's owner-failure reporting and mutable-invalidation findings were fixed and reapproved. No browser/capacity claim. Existing64-job/4MiB JSON-expanded peer debt, outbound limits and delivery checks remain unchanged; no state-root interning, new accounting quotas or scheduling yet. An entry pins its latest full capture; baseline registration still incurs `runtime.observe` snapshot construction. Those costs and repetition growth remain for later increments. Increment3 is recorded below.

**Increment3 complete:** entry-owned `CaptureStore` writer capabilities verify game/branch/version and content before canonical root reuse. Cached conservative root/metadata weights replace per-peer JSON sizing; each publication's logical debt counts distinct roots once, while store charges persist until final handle release. Entries retain only admitted state-only owner handles, release idle ownership and reacquire a fresh action-free baseline after capacity recovery. Transport retains queued/in-flight handles; cancellation releases queued work immediately but active work only in `finally`. Admission failure reports delivery failure, never faults the committed game. Existing detached APIs and late authorization/projection remain unchanged.

Store candidates are now enforced as logical admission quotas (2MiB/publication,8MiB/game,64MiB/global,8 games,64 publications/game,2,048 handles);4MiB/64-job peer limits and wire bounds remain. They are NOT validated healthy capacity or heap ceilings. Existing upstream runtime clone/freeze remains synchronous and outside this ledger; only bounded synchronous store construction is reserved/accounted here. Scheduled construction/pending-source admission remains increment4 work, not silently completed.

Verification:100 runtime/store/outbound and149 focused PostgreSQL/TLS cases passed; parent committed-baseline-plus-increment normal gate542pass/nine DBskips, database gate750pass/no skips, including format/lint/types/build. Independent read-only review approved. Synthetic repetition profiles:1,024 positions weigh1,860,542 bytes (three peer jobs exceed4MiB);2,048 positions fail publication admission. Clone/freeze and sizing costs were measured in the synthetic test, not genuine multi-match capacity. Inherited drafts excluded/restored; no browser/Stage10.9 acceptance claim. Increment4 is recorded below.

**Increment4 complete:** new-seam sources are admitted before retention and constructed by one process-wide ready-game queue with incremental owned copying/freezing. `dispatch` is no capture-delivery barrier; registration requires an actually invoked baseline and an exact live owner. Synchronous narrow rollback sidecars are carried through delayed construction; idle/failure paths clear them. A separate lazy legacy host lane preserves old synchronous detached callbacks. Consumers/tests were audited and synchronized on capture/barrier completion, not sleeps or dispatch completion.

Preparation is shared per DB pool, rotates games/peers, leaves two connections outside its configured capacity calculation and releases its slot before receipt waiting. A monotonic queue-age timer defaults to2seconds independently of gameplay/receipt clocks and rearms before each subsequent packet's preparation; original capture pin age remains stable. Local pressure targets oldest pinned work with stable peer-ID ties; active references stay charged until settlement. Existing quotas/wire limits are unchanged. Same-runtime/exact-head/deep-equal final roots are aliased only in the new construction source, avoiding a duplicate-source rejection without changing legacy graphs.

Verification: final focused host42/42, unit34/34 and focused TLS14/14 plus3new concurrent-match/queue-age cases passed; parent committed-baseline-plus-increment normal gate556pass/nine DBskips, disposable PostgreSQL gate772pass/no skips, including format/lint/types/build. Independent review findings concerning ninth-game routing, missing/dead baselines and idle sidecars were fixed, including the later existing-owner-loss interleaving. A final TLS regression also reproduced/fixed final-state preparation waiting after the first action ACK with no active queued-age timer; per-packet rearming now covers that idle-capacity case without early release. Initial genuine8-seat human regression failed source admission at2,109,142bytes; source-only proven aliasing fixed it without raising limits. One later gate hit the pre-existing backend-cleanup assertion; final full gate passed unchanged. Inherited drafts excluded/restored; no browser or production-capacity claim.

Residual costs: synchronous bounded admission/equality and single wide-object enumeration/freeze cannot be preempted; final gate measured wide rejection about3.3ms (an observation, not a latency guarantee). Pending reservations conservatively charge2MiB each, so bounds can reject work. Legacy compatibility cloning and gameplay/history operations remain synchronous. No compression, deltas, persistent maps or quota increase. **Historical increment4 boundary:** increment5/Stage10.9 was still incomplete at that checkpoint.

**Increment5 complete:** genuine mixed2/4/8, five actual mixed8 seeds, ten matches on one live host/transport and two concurrent mixed8 matches passed. Functional head-synchronized drivers are not open-loop capacity evidence; a separate six-sender/singleflight burst delivers all12 actions to seven healthy peers under delayed auth/withheld receipt. An auth-held overload regression proves the unchanged four-outstanding ingress boundary. Saturation/ninth denial/recovery, lifecycle/privacy and queued/active lifetimes remain covered. Independent review's ingress-drain/intermediate-state fixed-N findings and browser helper assumptions were fixed and reapproved. Final normal gate556pass/nine DBskips; database-enabled779pass/no skips with extended capacity enabled; dedicated PostgreSQL221pass/no skips; complete Chromium91pass/no retries. Earlier failed browser gates and narrowly corrected test assumptions remain documented in [acceptance evidence](../stage-10-acceptance.md), not counted as passes. Adopt only the four coupled limits above; no count/wire/deadline/architecture change. Logical bounds do not certify hard heap limits, unrestricted repetition growth or an eight-long-game fleet soak. No Stage11 work.



## Original capture root cause

Source: `docs/transport-capture-adr.md` lines37–46 at `9de7104`; preserved except relative-link rebasing.

## Root cause

`GameRuntime.#deliver` clones each publication per subscriber to isolate mutable consumers; `Readonly` does not freeze data. `PostgresGameHost.#bind` installs one runtime subscription per observer, multiplying copies by peers/tabs. Separate detached `MemoryHistory.read()` calls create action-before, action-after and final snapshot objects. Equal values therefore do not share identity; `structuredClone` preserves existing aliases but cannot discover equality.

The engine does **not** blanket-clone states: `applyAction` starts from the prior state and constructs replacements. Repetition tracking shallow-copies a growing dictionary whose private keys encode complete gameplay positions. Runtime/history detachment loses opportunities to reuse roots and components.

Transport retains complete captures through ordered receipts and charges expanded JSON per peer. The genuine8-seat failure retained2,800,294 bytes when a1,411,729-byte capture arrived, exceeding4MiB at depth3. Authorization/projection latency permits backlog despite immediate ACKs. Compression experiments bounded counters by discarding work and starved slow peers; they did not validate production delivery.

**Source anchors:** `src/runtime/runtime.ts` (`#deliver`, `#view`, `#commit`); `src/server/game-host.ts:#bind`; `src/persistence/memory-history.ts:read`; `src/game/repetition.ts`; `src/server/transport.ts` (`#publication`, `#publish`).



## Original candidate resource design and migration risks

Source: `docs/transport-capture-adr.md` lines66–83 at `9de7104`; preserved except relative-link rebasing.

## Proposed resource bounds

These are the **historical initial migration candidates**, superseded by the adopted Stage10.9 coupled8MiB source/publication,32MiB peer,32MiB/game,256MiB/global configuration. Their accounting design remains unchanged; neither old nor new numbers are physical heap ceilings or unrestricted capacity promises:

- **Shared payload:**64MiB process-wide,8MiB/game,2MiB/publication; at most8 capture-active games. Cache conservative root weights including keys/strings/arrays and metadata. Charge each canonical root once while retained. Visit aliases once within a root; conservatively charge shared descendants again across distinct roots, avoiding a complex per-object accounting system. This is not physical-heap accounting.
- **Peer debt:** cache a publication's metadata plus distinct root weights once, rather than expanded JSON aliases. Sum those charges across each peer's queued/in-flight publications, even where adjacent publications share roots. Initially retain4MiB logical debt and64 jobs/peer; sharing does not itself prove this is adequate. Cap64 publications/game and2,048 handles globally. Keep32-message/256KiB outbound limits and2-second receipt timeout; propose a separately tested2-second queued-age cutoff.
- **Construction:** reserve a game/job slot and2MiB allowance before construction; initially one construction globally. Pending sources consume the same store budget. If source ownership cannot be bounded before asynchronous work, fail delivery admission. Freeze/size in bounded scheduled work, not an unbounded runtime callback. Keep construction overlap charged until temporary references disappear; finalize to cached root charges. Native/clone scratch remains separately measured headroom.
- **Lifetime:** pending, queued, active and invalidated-but-unsettled work occupies quotas until settlement. Final root-owner release removes its charge. An empty delivery store releases its game slot even if gameplay remains live. A ninth game's delivery is denied while eight slots are occupied—not its authoritative commands. Denied existing streams reset/disconnect.
- **Pressure/fairness:** within an overloaded game, disconnect the peer pinning the oldest queued capture first (stable peer-ID tie break). Do not evict unrelated healthy streams. Schedule ready games/peers round-robin. Bound authorization/projection preparations by spare DB pool capacity after writer leases and a control/recovery reserve, one/peer; release that shared slot after emission submission, **before receipt wait**, while retaining capture/output charges. This requires separating preparation from receipt lifetime, not wrapping existing `outbound.prepare` with a long-held semaphore.

Actual heap/native/RSS headroom requires measurement. Neither payload weights nor the rejected128MiB codec trial establishes a hard memory limit. Deployment admission/OS limits need a separate decision if a hard process ceiling is required.

## Migration and risks

Review small steps: immutable capture/registration contract; entry-level fanout/handles; canonical roots/accounting; real multi-match validation. Preserve DTOs, game/bot rules, persistence and full replay checks. Persistent maps/deltas require a later ADR.

Risks: mutation crossing viewers, registration races, incorrect same-head control deduplication, premature/double release, slow peers pinning history, expensive sizing/freezing, and host queue/authorization throughput remaining the bottleneck. Sharing reduces allocation; it does not guarantee delivery capacity.



## Runner lifecycle recorded verification

Source: `docs/game-host.md` lines65–70 at `9de7104`; preserved except relative-link rebasing.

## Runner lifecycle acceptance — Stage 10.8

New test-only integration evidence exercises real host/runner fresh-process restoration (action-free baseline, preserved receipts, no-human pause, authenticated human resume and one bot reply), nested remaining time across multiple absences, and successor lifetime/knowledge isolation. Finished-match transactional `not-ready` denial leaves the exact old writer/snapshot and rollback window open; rollback then produces an actual runner draw. Successful handoff makes retained old runtime dispatch reject `closed` and binds successor-only memory and drawing. Existing autonomous frame-failure cleanup tests remain in the gate. Trusted finishing is a successor precondition, not complete autonomous-match evidence. No production behavior changes in10.8.

Final gates: normal518 pass/nine database skips; disposable PostgreSQL-enabled717 pass/no skips. Independent review's weak successor assertions were strengthened and reapproved. D010/D011 unknown-knowledge waits remain, and full Stage10 acceptance is10.9.



## Transport verification and prior acceptance audit

Source: `docs/transport.md` lines199–221 at `9de7104`; preserved except relative-link rebasing.

## Verification

`src/server/transport.postgres.test.ts` uses real ephemeral HTTPS, explicitly trusted test certificates, real Socket.IO clients and disposable PostgreSQL. It covers session cookies/origins, forged/duplicate/oversized credentials, 2/4/8 isolated seat-private baselines, multiple-tab presence, cancellation/revocation races (including committed presence), non-refreshing expiry and another-tab refresh, delayed-auth reveal expiry, stale handoff routing, restart without private peek replay, post-handshake origin rejection, nonparticipant/pre-creation privacy, storage failure cleanup, shutdown during pending authentication/attachment, issuance/event limits, binary and oversized packets. Stage 8.9 additionally drives the ten supported command types with authenticated clients, including 2/4/8-seat drawing/penalties/round interactions and punishable peeks. It covers cross-tab duplicate delivery, changed/cross-seat ID collisions, abandoned branches and recovery, stale procedures, wrong routes/forged identity, cancellation while waiting in the runtime queue, current controller checks before cached receipts, admission SQL failure and failed durable commits. Stage 8.10 adds 2/4/8-seat ordered live actions/state, exact multi-action jobs, private peeks/transfers, no retry/recovery replay, pending-publication rollback/resync invalidation, automatic successor/recovery baselines, non-acknowledging/forged-receipt clients, capture overflow and stream-reset rate regression coverage. Stage 8.11 adds eight scenarios for 2/4/8-seat external claims/votes/retries, exact withdrawal replies, author/action/branch provenance, closed scopes, durable recovery and queued claim cancellation on disconnect/revoke/expiry. Stage 8.12 adds eleven scenarios for owner-only history/rollback privacy at 2/4/8 seats, pre-creation notices, warning/head/ordinal checks, fork/recovery retry identity, queued admin disconnect/revoke/expiry, and receipt-time resync invalidation. Stage 8.13 adds fifteen TLS/PostgreSQL scenarios for 2/4/8 chat, no-game/non-roster membership, canonical identity/context across rollback/recovery/start, byte prefixes/oversized legacy rows, failed INSERT/retry, queued chat disconnect/revoke/expiry and prepared-history resync cancellation. Stage 8.14 adds thirteen TLS/PostgreSQL cases for 2/4/8 initial starts/concurrent retries, result-head validation/historical acknowledgments, one-seat/forged configuration, join/preparation races, failed atomic successor start, and queued disconnect/revoke/expiry at lookup/handoff. These focused fixtures still use trusted APIs to finish matches where necessary. The separate Stage 8.16 suite below instead bootstraps and finishes matches entirely through network operations.

Two unit tests cover limiter windows/cardinality, four outbound tests cover bounded/invalidated/uncertain delivery, and four runtime admission tests cover queue admission. Four new claim-admission tests cover atomic resolution/retry/failure behavior; four evidence tests cover scopes, actors, automatic incidents and nested provenance. The host PostgreSQL suite covers lifecycle rebinding and listener/reporter failure isolation as well as actual queued-attachment cancellation. The dedicated PostgreSQL runner includes the transport suite. These checks do not establish browser cookie behavior, a browser UI/application or reliable/exactly-once action delivery.

### External complete-match verification — Stage 8.16

`src/server/external-match.postgres.test.ts` adds three full 2/4/8-seat scenarios (plus parent), registered in `test:postgres`. Infrastructure construction, migrations and injected deterministic randomness/time remain server-side test setup; every credential, lobby creation/join, start, manual draw, gameplay/procedure/admin/chat operation goes through real HTTPS/Socket.IO. There are no direct access/host/runtime gameplay calls, authoritative state/history reads, SQL gameplay fixtures or full-information match helpers. Each acting seat selects from its own wire hand, public table/turn and its remembered timed reveal. Cross-seat projections are combined only for assertions, never move selection; the penalty donor is designated by public eligible-seat order, and every seat chooses independently.

All three matches deal 36 cards, finish within a 1000-command regression budget and agree on the executable revision-1.3 result. They check disjoint opaque hand/stump/table handles, public card counts/conservation, matching shared projections and private-only draw/open/transfer observations. Strict envelope/state/procedure/control/action allowlists reject raw payload fields. Repeated draw/play/open requests preserve original receipts, do not regress current cursors and emit one action per seat across reconnects. All three then start a successor from the observed finished head, retry the canonical start and receive state-only dealing baselines.

The four-seat run also drives a punishable out-of-turn draw, exact retained chat retries, a chat-backed claim with canonical retry and unanimous withdrawal, episode deduplication, private penalty contribution/refusals, an illegal own peek with exactly one actor-only observation and no card movement, metadata-only owner history/nonowner denial and owner rollback/retry. It verifies the selected pre-action projections, exact inherited prefix/parent and retained abandoned future, one audit/notice, stale-branch rejection and retained original chat context. Reconnecting a participant during another ballot pauses the timer at six seconds, preserves that remainder over 31 seconds of absence and returns a state-only baseline; votes and refusal penalties then settle before ordinary play finishes.

This is controlled-clock Node network integration evidence for the existing executable rules, not browser cookies, manual UI play, production randomness/load, readiness/house-rule workflows, bot decisions, all possible rule scenarios or revision-1.4 results/minigame. At this 8.16 boundary Stage 8 awaited acceptance audit; D005/8.18 subsequently resolve the routing/server-consent prerequisites. No browser/later-stage implementation is implied by these scenarios.

### Acceptance audit — Stage 8.17 (documentation only)

The audit in `IMPLEMENTATION_PLAN.md` maps current transport checklist/exit evidence to source and tests. Existing server privacy, retries, ordering, resync and initial technical bounds are verified within their documented supported scope. This is not browser, readiness or production acceptance. No handler, contract or test changes are introduced.

At this historical audit boundary, literal rooms and agreements/readiness contracts remained approval-blocked. D005 was subsequently resolved and implemented in Stage 8.18 above: private per-socket routing is explicitly accepted and agreements/acceptance has its own HTTP state/mutation boundary plus atomic new-start gate. A no-game socket resync still returns unavailable; it has not been repurposed into a lobby-state response.

The certificate/private key under `src/server/testing/` are **public, disposable test fixtures**, trusted only by explicit Node test clients/upstream agents and isolated Playwright test contexts. Never use them in deployment, install them in a system trust store, or disable global TLS verification to run the suites. Stage 9.1 browser acceptance of this public certificate is scoped to its test contexts, never the development CLI or production.


## Stage10 publication checkpoint — original handoff

Source: `HANDOFF.md` at `9de7104`, retained for unique diagnostic metrics/artifact locations. Its publication-time working-tree statements and next steps are historical, not current instructions.

# Penky session handoff

## Current boundary

- **Stage10.9 and shared-capture migration increment5 are complete within the approved acceptance envelope. Stage11/11a are untouched.** Stop here; do not begin Three.js or revision1.4/minigame work without a new task and its decision gates.
- Branch `main`; prior HEAD `f14fce7`, implementation baseline `6d6398b`. This handoff accompanies the Stage10.9 acceptance changes; use `git log -1` for their eventual commit. Commit/push result is reported by the agent after final review/publication, not assumed here.
- Source of truth: `AGENTS.md`, `README.md`, `IMPLEMENTATION_PLAN.md`, approved `docs/transport-capture-adr.md` and **`docs/stage-10-acceptance.md`**. The latter consolidates workload metrics, acceptance mapping, failure diagnoses and exact verification boundaries.
- The session-created disposable compose PostgreSQL18 `penky_test` on loopback55432 is removed during final cleanup. No test/subagent should remain active at handoff.

## Adopted configuration / preserved contracts

The operator approved and the final gates validated the **coupled** defaults: **8MiB source/publication and pending allowance,32MiB peer debt,32MiB/game,256MiB/global**. Only those four production constants changed (`src/runtime/capture-construction.ts`, `src/server/transport.ts`). No progressive increases, dependencies, architectural redesign, gameplay/schema/DTO changes or weakened safeguards.

Counts remain8 capture-active games/64 publications per game/2,048 handles,64 peer jobs; outbound32 packets/256KiB,64KiB prepared frames; separate2-second receipt and per-packet queued-age deadlines. Ingress remains four outstanding operations/socket,20 events/second/socket and120/minute/credential. These are **logical bounds, not heap ceilings**. Complete repetition/replay data remains intact; unknown bot knowledge still waits conservatively.

Keep post-commit immutable ordered captures, live action-free registration barriers, synchronous rollback sidecars, legacy detached contracts, fresh per-seat authorization/redaction, opaque IDs and explicit reset/no-gap semantics. Cancellation retains active ownership until settlement; no-human/nested timers and atomic persistence are unchanged. No compression, deltas or persistent-map work is authorized.

## Delivered tests and review

- Preserved/integrated inherited drafts: real installed-runner mixed2/4/8 matches in `src/server/external-match.postgres.test.ts`, real browser runner dealing/handback in `tests/browser/presence.spec.ts`.
- Functional driver commands connected humans only, never the bot. Every received owner round state checks fixed N. Opt-in cases reuse one live host/transport for ten mixed8 matches and run two complete mixed8 matches concurrently in one Node process/shared pool/store/schedulers, with separate clocks/hosts/transports. Both ran in the final database gates.
- `src/server/transport.postgres.test.ts`: six independent singleflight senders must deliver all12 actions to all seven healthy peers under delayed authorization/one withheld receipt. Original12-attempt single-socket overload is separately denied at the four-outstanding boundary; assertions occur after transport drain, allow only legitimate presence-clock transitions and forbid submitted gameplay in committed history.
- Exact8MiB boundary/reservation tests and updated synthetic diagnostic labels remain in the gate.
- Browser test-only fixes: returned Seat3's real bot can already have approved withdrawal, so omit only that redundant human click with explicit own confirmed-yes/recorded-response/no-button assertions. Successor race waits for actual rollback notice/restored version before releasing the captured stale start; RPC completion alone was not a capture-delivery barrier. No timeout increase or application change.
- Independent read-only review approved quota/test scope, ingress-drain/intermediate-state fixed-N fixes and both browser corrections; reviewers ran no tests. Final independent publication review inspected the gate logs and consolidated diff, found no issues, and approved publication; it ran no tests.

## Final executed gates

All inherited drafts were included; no failed/empty/timeout-only invocation is counted as a pass:

| Gate | Result |
| --- | --- |
| Normal `npm run check` | **556pass / nine explicit DBskips**, format/lint/types/build pass |
| PostgreSQL-enabled `npm run check`, `PENKY_ACCEPTANCE_CAPACITY=1` | **779pass / no skips**, format/lint/types/build pass |
| Dedicated `npm run test:postgres`, same flag | **221pass / no skips** |
| Complete Chromium suite | **91pass / no skips / no retries**,15.5minutes |

Additional earlier acceptance: five actual injected xorshift32 mixed8 seeds1/7/42/314159/3737844653 all finished, up to479 repetition positions with no observed sequence gaps; human and genuine mixed2/4/8 matches; focused host42/42 including saturation/ninth denial/recovery; ten-same-live-server and two-concurrent8 phases. Final database gates reran the functional multi-match tests with the strengthened fixed-N assertion. See the acceptance report for useful throughput, queue/pin diagnostics, CPU/event-loop, store and heap/external/RSS samples.

Functional match drivers synchronize on received heads, not independently offered load. The separate short offered burst is not an eight-long-game fleet soak. No hard physical-memory guarantee, unrestricted repetition length, manual/native-device/Firefox/Safari or production release certification is claimed. One separately labeled diagnostic GC per seed was outside its workload and not a pass criterion; final repeated-workload gates used no forced GC.

## Failure history — resolved within scope

- Original burst overloaded unchanged ingress: debugger confirmed queued4,144,988B/two capture jobs. It was an invalid success workload; both realistic independent-client success and overload-denial coverage are now preserved.
- Initial Chromium84pass/3fail/4unrun: four-seat helper attempted duplicate consent; successor page creation crashed; withdrawal worker exited3221225794. All failed tests were rerun individually before a full repeat. The process failures passed unchanged and did not recur in subsequent full runs; underlying OS cause remains unproven.
- Later90/91 Chromium exposed ACK-versus-capture timing in the successor helper. Focused corrected race passed twice, then final full91/91 passed. Earlier failed gates were not hidden, retried into an aggregate pass, or waived.
- A prior900-second command wait ended while its child continued; final failure output was collected after that child exited. Do not overlap another DB runner with a timed-out child still alive.

## Reproduction / local artifacts

Use Node24+ and npm; final environment Windows/Node26.13.1/Chromium/PostgreSQL18. Only a new disposable `_test` database may run these failure-injection/corruption/writer-termination tests. Run independent suites serially:

```sh
npm run db:test:up
npm run check # with no PENKY_TEST_DATABASE_URL configured
export PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55432/penky_test'
PENKY_ACCEPTANCE_CAPACITY=1 npm run check
PENKY_ACCEPTANCE_CAPACITY=1 npm run test:postgres
npm run test:browser
npm run db:test:down
```

Extended functional capacity cases are opt-in and take several minutes; their explicit skips without the flag are not new acceptance evidence. Chromium may take15–22minutes, so allow an adequate **command wait**, not larger test deadlines.

Local metadata logs/profiles may expire; the durable summary is `docs/stage-10-acceptance.md`:

- `/tmp/penky-stage109-normal-final.log`, `penky-stage109-db-final.log`, `penky-stage109-postgres-final.log`, `penky-stage109-browser-final.log` — complete green gates.
- `/tmp/penky-chromium-focused-four.log`, `penky-chromium-corrected-four.log`, `penky-chromium-focused-successor.log`, `penky-chromium-focused-withdrawal.log`, `penky-chromium-corrected-successor.log` — isolated diagnosis and fixes.
- `/tmp/penky-chromium-original-artifacts/`, `/tmp/penky-chromium-final/` — prior error-context snapshots; traces/screenshots were disabled, so none were claimed inspected. No raw capture/credential archive was persisted.
- `/tmp/penky-coupled-validation-profile.json`, `penky-coupled-validation-profile.seed-*.json`, restoration manifest/log — five measured seeds. The reversible script targeted the **pre-refactor** test layout; inspect anchors before reuse, never execute blindly.
- `/tmp/penky-coupled-capacity.log`, `penky-coupled-host.log`, `penky-coupled-corrected-slice.log`, `penky-burst-diagnostic-6196.json` — earlier resource and exact-ingress evidence.

No Stage11 work was started. Remaining fleet/long-game soak/deployment sizing and manual usability are prelaunch operational tasks, not permission to expand this completed increment.
