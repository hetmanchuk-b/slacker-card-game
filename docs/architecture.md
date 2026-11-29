# Current architecture and cross-module contracts

**Owner:** module boundaries and cross-cutting invariants/approved design constraints. This is not the progress tracker; [the roadmap](../IMPLEMENTATION_PLAN.md) owns status, [the decision register](open-decisions.md) owns approvals, and [Stage10 acceptance](stage-10-acceptance.md) owns verified results. Read the overview, then only a relevant heading. Origin-stage labels identify provenance, not missing later features. Superseded global scopes and migration evidence are [historical](archive/architecture-and-transport-history.md).

## System overview and contract owners

Stages1–10 compose a functional multiplayer game: deterministic rules → serialized runtime/atomic persistence → private host/capture ownership → viewer-specific projection and authenticated transport → React UI or permitted bot policy. Neither rendering, network delivery nor bot memory becomes authority.

| Module | Current responsibility | Detailed owner |
| --- | --- | --- |
| `src/game` | Injected-input decisions, atomic recorded events, deterministic replay/invariants | Cross-cutting [determinism](#determinism-and-identity), [atomic consequences](#atomic-automatic-consequences), approved rules |
| `src/runtime` | Per-game ordering, clocks, suspension, receipts, permitted-memory capture/recovery | [Runtime](runtime.md) |
| `src/persistence` | Atomic frames/history/branches/rollback, guest/lobby records and successor handoff through `pg`/SQL | [History](history.md), [PostgreSQL](postgres.md), [lobby persistence](lobby-persistence.md) |
| `src/projections`, `src/protocol` | Allowlisted viewer views/metadata, strict external DTO decoding; never authorization by themselves | [Protocol](protocol.md), projection/owner-history sections below |
| `src/server` | Durable single-writer host, shared immutable captures, cookie identity, guarded admission and bounded ordered-or-reset delivery | [Host](game-host.md), [guest access](guest-access.md), [transport](transport.md), [capture ADR](transport-capture-adr.md) |
| `src/bots` | Pure decisions from permitted seat views/memory; host-owned fenced runner | Bot sections below, D006–D013 and [runtime](runtime.md) |
| `src/client`, `src/dev` | React/Vite input/presentation and loopback HTTPS composition; no authoritative modules in browser bundle | [Browser contract/setup](browser-client.md) |

Engine entry points are `decide`, `applyAction` and `validateState`; raw state/events/history remain server-private. UI may attempt specified violations. Bots never inspect authority/history to fill unknown knowledge. Dispatch acknowledgment is not scheduled-capture delivery; replay/rollback, privacy, authentication and no-human suspension remain mandatory.

**Current vs planned:** Stage11.2 adds a read-only Three.js current-state overview alongside existing HTML controls; [the browser contract](browser-client.md#static-table-overview--112) owns this presentation-only boundary. Coupled capture defaults are adopted in the ADR; there is no compression/delta/persistent-map redesign. Polished Three.js, revision1.4 result/minigame changes and release hardening are [planned stages](../IMPLEMENTATION_PLAN.md), not present architecture. Approved future parameters do not resolve open rule questions. No production game-server CLI, hard heap/fleet guarantee or manual/native certification is implied.

## Bot observation adapter (10.1)

`src/bots/observation.ts` is a trusted pure adapter, not an autonomous policy or runtime subscriber. It binds an existing seat and composes `projectLiveGame`/`projectAction`; only detached returned projections may enter policies. Committed seat entitlement, not network receipt, defines availability (D006). Current views never reconstruct private historical observations. Fresh action capture classification remains server-owned; duplicate captures return no observations. Null-state lifecycle changes invalidate binding. Permitted memory, durable checkpoints and the host-owned runner are implemented by the composed modules below; they are not responsibilities of this pure adapter.

## Pure permitted bot memory (10.2)

`src/bots/memory.ts` consumes only 10.1 outputs, keyed by game/seat, independently of controller identity. Source heads preserve provenance. Current views and matching fresh action captures must be supplied together once per committed head; repeated heads do not reapply actions, while same-head live reveals may teach trump. Gaps and unseen heads with empty captures invalidate dealing/opening continuity, not already learned trump. Empty captures may be duplicate-redacted rather than proof of no effect; this conservatively also forgets continuity for genuinely empty fresh actions. Unknown trump is distinct from an observed spade/no-trump reveal. Private final-hand draws can teach trump only with the matching empty-deck reveal phase. No general private-face ledger is added.

D007 selects branch-scoped restoration: the caller supplies an exact earlier permitted checkpoint (or empty memory for missing knowledge) at the target. The reducer never selects/checks ancestry against raw history, captures checkpoints, writes storage or schedules commands. Original source heads remain ancestor provenance, not fresh branch disclosures. Generic between-round snapshots cannot prove rights; the original contiguous play-only proof is superseded by the exact D013 play/pickup boundary proof below, not by retrospective baseline repair. Legal opening records consumption, hand obstruction preserves it, and missed/complex boundaries remain unknown. No bot policy may interpret unknown as absent.

## Atomic bot-memory capture (10.3)

The serialized runtime owns current permitted memory for every seat plus a256-entry FIFO of exact pre-command permitted checkpoints. Capture is independent of sockets/subscribers/controller identity and uses the10.1 adapters/10.2 reducer, never archive reconstruction. Runtime checkpoint version2 embeds memory schema version1; existing frame transactions atomically store it with history and receipts. Version1 runtime recovery initializes unknown memory. Restore/rollback suppress historical transient disclosure; missing or evicted target knowledge stays unknown. Strict recovery validation binds seats, heads, command targets and ancestor provenance. No new SQL schema, publication payload, policy scheduler or autonomous command is introduced. See D008, `runtime.md` and `postgres.md`.

## One-action bot orchestration (10.4)

The host owns a runner subscription for each installed live writer and stops it before release. `choosePenaltyRefusal` receives seat-authorized current views only and selects an explicit refusal for an eligible unanswered bot penalty contribution. Trusted orchestration binds seat/controller/branch and a cancellation signal through `GameRuntime.botAdmission`. Exact head, runtime identity, publication sequence and controller tenure are rechecked before receipts inside the runtime queue. Human command semantics and no-human suspension remain unchanged; admitted atomic actions finish. The orchestration composes the dealing/play/procedure policies below; it does not originate accusations or change the ordinary network API. D009 records this seam's original narrow approval; later D010–D013 approvals govern the composed policies. See `runtime.md`.

## Legal dealing with permitted memory (10.5)

The runner now composes refusal with `src/bots/dealing.ts`. Policy inputs are only seat-projected current observations and detached committed own-seat memory. Runtime installs the readable memory copy only after persistence with its published snapshot, preventing draft disclosure during blocked/failed commits. Draws require the private initial notice or remembered successful clockwise draws at the exact head. Missing order waits (D010), including legacy recovery; no authoritative dealing-order/trump lookup is allowed. Existing projected reveal capture supplies legitimate trump memory; pause/procedures/reveal block draws. The dealing policy does not own round play, permanent recipient hints, expiry commands or broader social decisions; the composed runner uses separate policies below.

## Conservative legal play (10.6)

`src/bots/play.ts` uses only committed own-seat permitted views/memory. It chooses first legal leads/beats or a bottom pickup with nonempty hand, reusing `canBeat`. Unknown trump requires legality under every allowed trump. Mandatory own-turn stump opening requires a positively remembered right; unknown rights wait indefinitely if necessary (D011), never probing authoritative legality. Engine automatic consequences and fixed N remain authoritative. Runner admission/handback/fault fences are reused unchanged. No memory proof expansion or social policy is added. The original unknown-right fixture evidence remains in the completed-stage history; D013 supplies only its approved additional proof. Genuine installed-runner acceptance is recorded in [Stage10 acceptance](stage-10-acceptance.md), not an unconditional liveness guarantee for missing knowledge.

## Conservative procedure policy (10.7)

`src/bots/procedures.ts` maps only eligible unanswered unpaused top-level projected procedures to explicit claim abstention, withdrawal consent or penalty refusal (D012). Suspended ballots and other seats' answers never become decisions; no evidence classifier or hidden-history access is added. Runner preserves queued exact-head/lifecycle cancellation and existing dealing/play. `choosePenaltyRefusal` remains compatible. Nested clocks, FIFO and verdicts remain engine-owned. No contribution strategy, accusations, withdrawal requests or human-only replacement votes are introduced.

## Runner lifecycle verification (10.8)

Integration tests bind existing host-owned runners to rollback, recovery, live presence and successor lifetimes without adding production interfaces. Fresh-process recovery instantiates the real host/runner and restores only durable permitted memory. Rollback excludes abandoned-future knowledge and preserves live connections; multiple absences and no-human suspension retain timer remainder. Trusted match finishing is a successor-test precondition only, not autonomous-match evidence. Existing D010/D011 waits remain; subsequent Stage10.9 acceptance is recorded below.

## Exact play/pickup opening proof (D013 prerequisite to10.9)

D013 supersedes the earlier simple-play-only knowledge ceiling, not the unknown-waiting policy. The reducer may learn a right at an exact fresh adjacent `round:n`/`between-rounds:n` → `between-rounds:n+1` action with nonempty play/pickup-only projected observations and an active empty-handed own seat with stumps. Final own counts establish the grant because the boundary ends automatic round movement and no suffix can consume/change the new right. Unrelated private transfers may be omitted; the proof does not require a globally event-free hidden suffix. Own transfer/opening/violation observations disqualify it. Gaps, missing/empty captures, same-head repair and unproven transitions remain unknown. No interface/schema/private authority hint changes.

Real engine/projector tests cover manual/automatic/compound boundaries and negative contexts. Existing policy-loop traces now finish but are not installed-runner acceptance. Recovery can still break continuity conservatively; subsequent installed-runner acceptance is recorded below.

## Shared capture migration — verified through increment3

The approved `transport-capture-adr.md` now has an immutable runtime seam, entry-owned fanout and a process-shared host `CaptureStore`. Writer capabilities bind canonical full-state roots to epoch/game/branch/version and reject inconsistent content. Cached conservative weights distinguish retained-root charges from each peer's publication debt. Borrowed callback handles must be retained synchronously for asynchronous use; queued and active references release at distinct lifetime boundaries. Idle ownership and game slots drain; delivery admission failures do not fault committed games. Complete replay and detached APIs remain unchanged.

The [approved capture ADR](transport-capture-adr.md#current-resource-bounds) owns current adopted bounds/accounting; old2MiB/4MiB candidates are historical evidence, not configuration. Construction scheduling and fair preparation below are implemented. Logical quotas are not heap/unrestricted-capacity guarantees; legacy detached/native work remains outside the store ledger. No compression, deltas or persistent-map redesign is implemented.

## Scheduled capture/delivery — verified increment4

The approved private timing amendment permits dispatch completion before new-seam capture delivery. One process-wide constructor admits sources before retention and incrementally copies/freezes supported owned graphs; exact head/content proof removes the duplicate final-state root only from the new source. Registration requires an invoked, live baseline/owner barrier. Narrow rollback sidecars are captured at commit, not reconstructed later. Legacy runtime and host subscriptions preserve synchronous detached behavior via a separate lazy compatibility lane.

Pool-shared game/peer preparation releases before ACK waits; active capture/output ownership stays charged. Monotonic queued-age deadlines rearm per packet and are distinct from receipts/gameplay clocks; local pressure uses oldest original pin age. Adopted quotas and the completed multi-match envelope are owned by the ADR/acceptance report. Synchronous bounded admission/equality and wide-object enumeration/freeze retain residual event-loop cost; neither logical accounting nor sampled workloads establish a physical-memory ceiling. Original increment gate counts are historical, not a new verification claim.

## Stage10.9 acceptance and adopted bounds

Genuine installed-runner mixed2/4/8 matches, five seeded mixed8 matches, ten matches on one live host/transport, two concurrent mixed8 matches, real offered bursts/slow-reader isolation, saturation/ninth recovery and full lifecycle/privacy gates now pass. Adopt the approved coupled8MiB source/publication,32MiB peer debt,32MiB/game,256MiB/global limits; count, ingress, wire and deadline safeguards are unchanged. Earlier increment-specific candidate bounds above are historical. [Acceptance evidence](stage-10-acceptance.md) records final779database/221dedicated PostgreSQL/91Chromium results and operational scope. Logical accounting is not a heap ceiling; conservative unknown-knowledge waits, repetition growth, native/legacy scratch and bounded residual synchronous cost remain. No architecture, replay/schema or gameplay change was required for this acceptance. Stage11 untouched.

## Agreed implementation seams

The current module contracts and approved architecture establish these test seams; the short roadmap tracks their stage status rather than owning interfaces:

- **Engine:** command decision, event application/replay, and invariant validation. This catches rules and deterministic transitions, not socket authentication or visual behavior.
- **Runtime:** serialized commands, clock, and randomness. This catches delivery ordering and timer suspension, not rendering.
- **Projections:** authorized player/history views. This catches information leakage, not whether a human remembers a revealed card.
- **Persistence:** atomic append and branch recovery. This catches lost/duplicated history, not transport delivery.

Tests cross these interfaces. No tests against private helper call order are required.

## Determinism and identity

- Use branded string IDs to prevent accidental mixing of seats, cards, actions, and branches.
- Card IDs are independent of faces. Production IDs come from cryptographically generated opaque identifiers.
- The engine receives time and bounded random integers as inputs, rather than importing system time or crypto.
- Creation records the card catalog, shuffled deck, and first recipient in its event. Replaying it does not re-run randomness.
- One accepted command produces one atomic action containing one or more events. It is a valid history unit; internal events are not independent rollback targets.
- A rejected command produces no action. A recognized in-game violation produces an accepted action with a violation outcome.
- Engine state and raw events are private authoritative data. They must never be sent directly to browsers or bots.

## Baseline current-state projections — Stage 8.1

`src/projections/game.ts` provides `projectGame({ head, state }, viewer)`, a pure allowlisted view of a committed server snapshot. The viewer is a trusted server binding (`seat` with seat ID, or `public`), not a browser credential. Unknown seated viewers and game/head mismatches fail with fixed errors that do not echo identifiers or state. No engine, runtime or persistence contract changes are required.

| Viewer | Private current data | Shared current data |
| --- | --- | --- |
| Bound active seat | Own hand faces and opaque own-stump command handles, never closed stump faces | Clockwise seat IDs/status/counts, public table bottom-to-top, deck/discard counts, safe phase/result fields and head |
| Bound finished seat | Same seat-local rights, no additional access after exit | Same shared fields |
| Public viewer | None | Same shared fields |

Ownership does not elevate this view. Output objects/arrays are newly constructed; extra properties on private inputs are not copied. Only own-hand and public-table IDs are resolved to faces. The host remains responsible for face-independent opaque IDs and for supplying committed rather than staged snapshots.

Dealing/reveal/pre-game-penalty phases expose only their type. Between-round and round phases expose leader/turn, round number and fixed target as applicable; no dealing-turn hint, trump, reveal face/timer or permanent trump record is included. Current results retain the existing revision 1.3 contracts; revision 1.4 changes remain Stage 11a work.

This baseline remains deliberately minimal. Stage 8.2 adds separate scoped live/action projectors below, preserving `projectGame`'s contract. Neither projector is a bot memory API or a network endpoint; metadata-only owner history is a separate Stage 8.3 projector below, and authenticated resync is integrated separately in Stage 8.8 below.

## Scoped live and action projections — Stage 8.2

`projectLiveGame(snapshot, viewer, nowMs)` composes the baseline with current procedure/control views and authorized transient disclosures. Time is supplied by the trusted server, never read from a system clock in projections. D002 records the approved presentation policies:

- Reissue the private initial-recipient notice only at dealing `drawCount=0` to the selected seat. Out-of-turn draws do not consume it.
- Show the final card only while its reveal timer runs with positive remaining time. Hide it during claims/disconnect suspension and at the deadline even if the expiry callback is delayed. Resume with the captured remainder, never a new ten seconds. Normal own-hand visibility is unaffected.
- Never expose `peekedStumps` in a current/reconnect view.

Claim/withdrawal views select safe claim fields, eligible seats, timer durations and only the viewer's own ballot/approval. The suspended ballot is projected explicitly. Penalties expose recipient/reason and only the donor's own reserved selection; recipients do not learn reserved cards before completion. Presence selects seat/connected/controller fields. Replacement timers continue independently during gameplay suspension; no raw control audit, receipts or timestamps are returned.

`projectAction({ before, after, action, delivery }, viewer)` is a **fresh committed action response**, not history or a reconnect feed. It checks same-game/same-branch adjacent heads and deterministic replay equality, replacing replay diagnostics with a fixed error. Only allowlisted movement/violation observations are returned, as one complete list: played cards and automatic pickups remain observable even when the final table is empty; draws/opens hide faces from other seats; the last draw does not create a permanent public reveal record. Illegal peeks are sent only to the actor for `delivery='fresh'`; duplicate deliveries yield no observations.

Nonzero penalty transfers consume the pre-action penalty's reserved choices plus any final response in the batch; faces go only to donor and recipient on the matching completion event. Newly auto-started penalties cannot receive a second user response within that same action; zero-card completion discloses no cards. No partial authoritative state is published.

**Caller obligations:** authenticate the viewer, use committed rather than staged snapshots, supply exact per-action pre/post pairs, and classify retries as duplicate. Replay consistency and a delivery tag do not establish freshness or durability; a stateless projector cannot prevent a trusted caller replaying identical fresh input. A runtime queue job may append several actions, so its overall head/state is not an individual action pair. The later committed-update publisher must integrate these APIs without leaking intermediate state or rebuilding private observations from history. Bot observation memory, rollback observation treatment and authorized delivery ordering remain their separate planned work.

## Metadata-only owner history — Stage 8.3

`projectOwnerHistory(capture, viewer)` implements D003 separately from current seat views. Its narrow trusted input is structurally compatible with `MemoryHistory.snapshot().value`: active/retained action histories, ancestry, immutable original owner, rollback closure and administrative audit. It does not read state snapshots or replay actions. Storage recovery/integrity validation and **successful commit capture** are caller obligations; taking a snapshot of an in-flight private draft does not make it committed. The pure projector checks viewer ownership before building output, validates structural game/head/ancestry references, and returns fixed errors without private diagnostics. Original ownership remains authoritative even when rollback restores a null pre-creation state.

Each branch has an active/abandoned label and one row per completed atomic action, including inherited prefixes and synthetic rollback rebases. Rows select action labels and recorded actors, violations, safe claim fields and final verdict/withdrawal decisions. They do not infer an original command when the event batch lacks that information. Individual ballot/approval values, penalty choices, card faces/handles (even public cards), initial-recipient notices, raw events, timestamps inside timer/rebase payloads and state previews are omitted. User-authored claim reasons remain text; the projector never enriches them with card data.

Branch numbers follow persisted ancestry insertion order. Display heads use `{ gameId, branch, version }`; claim links use their submission action version, and rollback audit links use ordinals. Raw branch/command/event/claim/procedure IDs are not display payloads, since they can contain correlated private data. Rows identify their original branch/version through nested ancestry. Administrative audit remains available even for a fork before creation with no synthetic action.

Rollback targets exist only on the active timeline while rollback is open. They select `{ expected: displayHead, beforeActionVersion }`, where the version identifies the completed action to roll back **before**, never an internal event. Inherited active-prefix actions and synthetic rebase actions are valid targets; abandoned-only futures are not. Closure disables every target even though it does not advance the action head. The authenticated owner-history/rollback adapter compares the observed display head with a fresh committed capture, resolve its branch/action ordinals to the server's private head/command ID, and invoke the existing runtime owner/warning/version/closure checks. These selectors are not standalone rollback authorization or a new persistence format.

The pure owner projector does not itself implement HTTP/socket authorization, pagination/rate limits, delivery ordering or UI. Those responsibilities are implemented by the authenticated transport and browser modules; display selectors never become authorization.

## External protocol boundary — Stage 8.4

`src/protocol/contracts.ts` declares an explicit browser intent union, version-1 envelope types and technical field limits. It is not derived from internal commands, so new system capabilities do not automatically become browser capabilities. `decodeClientMessage` accepts untrusted deserialized plain data, checks exact own fields at each known schema level, constructs detached validated intents, and returns only fixed technical failures. There is no actor/owner/controller/system/configuration authority, trusted claim scope, turn check or ordinary-play expected-version gate in the decoder.

`messages.ts` constructs safe acknowledgments/chat/start envelopes by selecting fields and fixed codes. State/action/history envelopes invoke authorized projectors directly rather than accepting arbitrary prebuilt payloads. The implemented transport publisher supplies stream epoch/sequence independently of game-head versions. Immutable chat author session IDs, private start receipts, DB sessions, runtime objects and error diagnostics are never generic payloads.

See `docs/protocol.md` for shapes, exact procedure/evidence/ordinal references, technical bounds and retry semantics. This library does not implement authentication, lobby admission/readiness, raw transport byte/rate limits, canonical start-intent orchestration, committed capture/publication or queued evidence/selector resolution. Test-only explicit server bindings demonstrate accepted rule-breaking attempts and receipts; they are not production handlers or online verification. Existing internal runtime/persistence/projection contracts are unchanged.

## Committed update seam — Stage 8.6

`GameRuntime.subscribe(receive, report?)` attaches only to a live runtime, receives an initial detached baseline, and returns an unsubscribe function. This avoids leaking private successor preparation through construction callbacks. Successful committed changes produce one final private snapshot plus exact fresh action pairs; rollback includes only its new child rebase/reconciliation. Same-head control changes, closure and actual handoff have publication sequences/kinds independent of game-head versions. No runtime options, checkpoint/history/frame schemas or existing projection contracts change.

Delivery promises are not awaited. Listener/reporter throws or rejections cannot enter command/deadline fault handling or undo committed receipts. Each listener receives its own clone after commit, published-read installation and deadline arming. Async completion order/backpressure, reliable delivery, transport epochs and authenticated projection remain host responsibilities; see `docs/runtime.md` for the complete interface and its synchronous capture constraints.

Never serialize a `RuntimePublication` to clients/bots. Use its detached snapshot/action pairs for authorized projections. Additional committed history must be captured synchronously at the callback point, never reread from a mutable draft after an await. No subscription is installed on private match preparation; successor attachment follows the successful atomic start result.

## Timer and pause model

Gameplay phase, claim/penalty procedure, and live connection suspension are separate concepts. A disconnected player does not erase the procedure being interrupted. `GameRuntime` turns injected clock deadlines into serialized system commands. The engine records logical clock suspension and the IDs of timers that were running; nested timers already paused by a claim/withdrawal remain paused.

Live socket/presence information is not part of rollbackable game state. Recompute disconnection suspension after a rollback. A replacement vote belongs to runtime pause management and runs while gameplay timers are frozen. Runtime checkpoints capture presence/controllers, accepted receipts and control audit records separately from engine history; old sockets are disconnected on recovery. See `docs/runtime.md`.

## Storage decision

Stage 7 now uses PostgreSQL with `pg` and explicit checksum-checked SQL migrations. No ORM is required. Versioned private frames store the operation archive (action batches, ancestry, ownership and rollback audit), active snapshot and runtime checkpoint, including accepted command receipts. An optimistic head update and frame insert commit together on one leased connection. `History` is the synchronous private staging interface; the runtime's awaited commit adapter is the durability seam. Public state/acknowledgment publication waits for it. Real PostgreSQL tests cover faults and separate-process recovery. Recovery can load a validated materialized history cache and replay its operation tail; independent full replay remains available for auditing. Lobby chat is separately retained with original author/scope/head metadata. Actual next-match handoff atomically closes old rollback and commits the successor, lobby pointer and start receipt. See `docs/postgres.md` and `docs/lobby-persistence.md`.

## Guest sessions and ownership

- No account system is required for the first version.
- A server-issued opaque session token authenticates a guest. In browser deployment use a Secure, HttpOnly, SameSite cookie over TLS; validate origin on socket handshakes.
- Bind session identity to lobby membership and seat identity on the server. Never trust an actor/owner ID supplied by a browser payload.
- Reconnecting uses the same session; a display name or a lobby code is not a reconnect credential.
- Persist the lobby owner's session binding. Owner privileges are checked on every administrative command.
- No implicit host transfer or spectator access to private history is introduced by this decision. Obtain agreement before adding host-transfer behavior.

### Durable guest-access implementation — Stage 8.5

Approved D004 is implemented in `src/server/guest-session.ts` and `guest-access.ts`: independent 256-bit bearer tokens with only SHA-256 verifiers stored; stable identity/seat binding; 30-day sliding expiry; revocation without membership deletion or ownership transfer; exact HTTPS-origin and host-only Secure/HttpOnly/SameSite=Lax cookie helpers. No account or recovery system is introduced. `003_guest_access.sql` is additive; existing private game frames and trusted lobby APIs remain unchanged.

Owner lobby/membership creation is atomic. Access serializes on credential then lobby rows; new admission also locks the current game head and validates its exact committed frame before treating it as finished. Existing members may reconnect during play/full capacity. New seats append clockwise after owner index 0, capped at eight; expired/revoked seats remain occupied. Assigned unfinished/pre-creation-rollback games keep admission closed. A later rollback never changes the old match roster to include newly admitted lobby members.

The match transition rechecks authenticated-lobby roster equality under its existing lobby lock, closing join-versus-prepared-start races without holding auth locks across a runtime queue. Legacy trusted lobbies have no automatic credential backfill/adoption. See `docs/guest-access.md` for APIs, lock order and residual integration boundaries. These libraries do not install HTTP/Socket.IO handlers, close expired/revoked sockets, infer game participation from membership, or make a returned binding a permanent authorization capability.

## Durable local host — Stage 8.7

`PostgresGameHost` in `src/server/game-host.ts` owns existing-game lease acquisition/restoration, current-lobby routing, aggregate seat presence, fault disposal/recovery and successful atomic successor adoption. Cold acquisition/lifecycle operations are serialized locally; no second writer or new persistence format is introduced. Each writer lifetime has a fresh epoch. Clock tasks are wrapped to detect swallowed runtime deadline failures; failed detach lookups evict stale connected views. Healthy shutdown checkpoints then disposes/closes every entry, including when another entry fails. See `game-host.md` for APIs, callback/non-reentrancy constraints, fault semantics and real PostgreSQL coverage.

The host accepts only trusted fresh guest bindings/canonical requests. It neither authorizes network operations nor implements publication delivery. The implemented transport adapters own expired/revoked socket handling, authenticated evidence/selector resolution, transport epochs/sequences and bounded projected delivery; the host is not the network authorization boundary.

## Authenticated TLS resync — Stage 8.8

`PenkyTransport` owns real HTTPS guest-session lifecycle and Socket.IO cookie/origin admission, per-operation membership checks, aggregate host attachment, and seat-private baseline resync. Only existing `resync` intents are implemented. No lobby-room state broadcasts, engine commands or action/history payloads are introduced. `PostgresGuestAccess.inspect` adds a non-refreshing watcher seam; optional host attachment cancellation is checked inside serialized admission before presence changes. Malformed events share bounded rate limits. Final credential validation precedes fresh runtime observation; projection and synchronous emission have no intervening await, preserving reveal deadlines across slow SQL. No network delivery promise is awaited in runtime/host queues.

See `transport.md` for endpoint/event contracts, byte/rate caps, expiry/revocation scan latency, lifecycle and trusted-certificate network/PostgreSQL coverage. Socket.IO and its test-only client were explicitly approved. Existing engine/runtime/checkpoint/protocol/storage formats are unchanged. Gameplay routing, canonical retries, evidence/selector resolution, reliable live publication and UI remain deferred.

## Authenticated gameplay admission — Stage 8.9

The operator approved additive `DispatchOptions.admit` for trusted queue-time authorization before receipt lookup. It receives a detached private snapshot, may await bounded non-reentrant server authorization, and rejects headlessly without state/receipt/persistence/scheduling changes. False is fixed `unauthorized`; thrown/rejected authorization is fixed `unavailable`, not proof of invalid identity or a runtime fault. Existing unguarded callers and persisted formats are unchanged; admitted atomic commits still drain after caller departure. See `runtime.md`.

`PenkyTransport` explicitly binds ten card/procedure/replacement intents to fresh server-owned membership/actor/controller, preserves exact game/branch/reference/request IDs, and emits only `makeCommandAck` after durable dispatch and final authentication. Current socket/expiry/roster/controller checks also protect cached receipts. There is no ordinary legality/turn/version gate, ID-namespacing change or generic command spread; separately bound claim resolution and live publication follow the contracts below. Wrong routes/stale branches and per-runtime request collisions remain technical failures, while valid current rule-breaking attempts reach the engine. See `transport.md` for real TLS/PostgreSQL coverage and excluded handlers.

## Authorized bounded live publication — Stage 8.10

The operator approved a server-private host lifecycle observer and bounded transport semantics. `PostgresGameHost.subscribe` forwards exact committed runtime notices and synchronously invalidates released epochs, then rebinds only successfully installed live replacements. Runtime/engine/persistence formats remain unchanged; listeners and reporters cannot hold authoritative queues through promises or failures. The transport never subscribes to private successor preparation.

`PenkyTransport` owns per-socket stream generations and bounded private capture plus wire queues. It authorizes each action/state through non-refreshing `inspectSeat`, checks current epoch/game/branch/roster/liveness, projects and starts actual emission in one synchronous observation prefix, and delivers exact actions before each final state. Initial/resync/recovery/successor baselines are state-only; invalidation discards unsent observations. Current-time and later-pause checks prevent delayed reveal disclosure. `AcknowledgedOutbound` permits one in-flight packet; an unpredictable nonce-backed Socket.IO receipt, timeout and count/byte bounds prevent unread recipients from growing underlying buffers. Network receipt waits occur outside host/runtime queues; uncertain emissions are never retried.

These are best-effort streams, not a reliable outbox. A fresh resync stream invalidates old work but cannot undo already-observed knowledge. The socket rate limiter now uses lifetime-stable identity, not rotating stream epochs. See `transport.md` for the externally observable receipt signature, initial bounds, resync/rebinding policy and verified real TLS/PostgreSQL cases. No UI or deferred incoming operation is introduced.

## Current implementation scope

Stages1–10 are implemented within the scoped [Stage10 acceptance](stage-10-acceptance.md). The current module map above and contracts below describe the composed system; the superseded global progress paragraph is preserved in [migration evidence](archive/architecture-and-transport-history.md#superseded-global-implementation-scope). Stage11 has its bounded static11.2 slice only; final interactive presentation, Stage11a and Stage12 remain incomplete.

## Authenticated lobby admission — Stage 8.15

The approved external slice uses separate POST creation/join JSON contracts and an explicit own-membership allowlist (`src/protocol/lobby.ts`), not socket/game commands or raw `GuestMembership`. `PostgresGuestAccess.createLobbyFromIntent` authenticates and serializes on the credential row before durable canonical lookup; additive migration 004 binds `(stable guest, exact request key)` to one original lobby. Lobby, owner membership and mapping commit atomically. Existing trusted creation and locked join/admission APIs remain compatible. SQL failure publishes no partial identity; recovery/retries never depend on an in-memory map or client-selected owner/seat. Keys and mappings are retained with membership, not accepted as credentials.

`PenkyTransport` enforces origin/cookie/media/UTF-8/byte/rate validation and rechecks credential validity before synchronous allowlisted response/cookie emission. Admission does not acquire a game writer, attach sockets or reveal state; Stage 8.18 additionally makes a genuinely new durable join clear acceptance/advance its epoch atomically. Clients explicitly resync; durable lobby membership still grants no old-match spectator rights. See `transport.md`, `guest-access.md` and `postgres.md`. Existing game/runtime/frame/checkpoint/socket DTO formats and dependencies remain unchanged.

## Lobby agreement acceptance — Stage 8.18

D005 explicitly accepts the existing private per-socket routing instead of adding literal rooms. New server-only HTTP workflow routes use guest access's credential → lobby → verified durable game-head transactions, without awaiting host/runtime queues while holding access locks. Data ownership is lobby metadata, not deterministic engine state: migration 005 adds exact text/acceptance epoch, per-member acceptance and an immutable per-game text/epoch binding. No game frame/checkpoint or canonical start request/receipt format changes.

`ready` means acceptance only, not general willingness to play. Epochs advance/clear everyone on actual text changes, new members and successful starts, not individual confirmations, connection effects or failed starts. CAS protects against accepting outdated agreements while allowing concurrent different members to accept one epoch. Reads allowlist public lobby metadata and original current-match agreements, never credential identity or private game data. Later edits/rollback retain both immutable match text and current lobby consent; active/restored matches lock mutations.

Final SQL start admission validates the exact roster and every durable member's consent under the lobby lock, then snapshots agreements and resets flags/epoch with the atomic old closure/new frame/pointer/receipt. Accepted retries resolve before gating/reset; zero-member legacy lobbies remain compatible. Optional deferred runtime closure lets the storage publisher persist a closed old-history copy on success or return false on fully rolled-back pre-write policy refusal, preserving the old writer/history/rollback window. SQL/cleanup faults remain fatal. Existing default handoff callers retain their contract; no runtime import of sockets, credentials or SQL is added. See `transport.md`, `guest-access.md`, `runtime.md` and `postgres.md` for precise contracts/tests.

## Browser shell and development composition — Stage 9.1

The implemented browser uses React/React DOM and Vite; the pure lobby-creation boundary does not itself own game/application socket subscriptions. `src/client/lobby-creation.ts` owns the tested guest-refresh/issuance, durable creation-reference and strict membership-response boundary. It imports wire DTO types only; no authoritative module enters the runtime browser bundle. `App.tsx` owns explicit native-form lobby interaction and composes the game views below; its lobby identity boundary renders only own allowlisted identity/safe errors. A nonsecret tab-scoped request key is persisted before dispatch and retained across reload/uncertainty; cookie credentials remain HttpOnly. Lost original credentials never silently become a replacement identity for saved creation. No new API, schema, game rule or persistence format is introduced.

`src/dev/server.ts`/`cli.ts` compose a loopback-only real HTTPS Vite front door and certificate-verified HTTPS transport upstream, preserving Origin/cookies and all existing authorization. Vite serves only client/node_modules paths and exposes no server environment variables. Database/TLS inputs and migrations are explicit; shutdown drains the composition. This is development/test startup, not a production TLS-termination/proxy trust policy. Build/check config preserves server emission and separately checks/bundles browser assets. Playwright uses real HTTPS/PG and isolated contexts with test-certificate acceptance scoped to those contexts; Node TLS verification stays enabled. See `browser-client.md` for operational setup and precise verified/deferred boundaries.

Stage 9.2 adds `LobbyMembershipClient` for existing cookie-authenticated join and explicit restore, strict own-membership decoding and an encoded nonsecret URL-fragment locator. No identity/role is restored from cache; opening/reloading a link requires explicit server confirmation. Default restoration cannot issue a guest; fresh issuance needs one-attempt UI consent and is blocked by any saved canonical creation reference. Create/join share UI serialization and independent original-creation retry state. This reuses existing admission semantics, including existing-member full/running bypass and indistinguishable refusal statuses, without a new API or client legality/roster inference. Browser running-admission tests use explicitly labeled trusted setup, not premature game-start UI. See `browser-client.md` for the original-cookie requirement and the locator's inability to authenticate or detect a different valid guest.

Stage 9.3 adds `LobbyAgreementsClient` and a membership-keyed `LobbyAgreements` component over the existing workflow HTTP routes. DTO types are imported only; strict nested decoding never imports authoritative runtime code or accepts raw private fields. Client state separates exact local draft, last verified workflow snapshot and pending/error/refresh authority. Reads are explicit, including same-epoch flag refresh; mutations carry the exact observed epoch and desired boolean/text, never automatic retries/rebases. Conflict, network and malformed replies disable mutations; old verified data/draft can remain visibly stale and copyable, never replaced with rejected payload data. Auth failure clears the workflow view without issuing credentials. Membership switch unmounts the old widget, and all operations share the App in-flight guard. Original match terms render from their independent immutable binding, while active-match editability is server-derived. No new game rule, API, schema, dependency or game socket is introduced. See `browser-client.md` for UI and test-fixture boundaries.

Stage 9.4 adds a browser socket adapter/controller (`game-connection.ts`), bounded pure stream/summary decoder (`game-stream.ts`) and `GameConnectionView` (extended by the current card/procedure controls below). Exact nonce receipts are acknowledged before processing; only one pending connect/resync/start is allowed and offline sends/automatic reconnection/retries are disabled. Physical reconnect plus resync fences uncorrelated old socket packets. Opaque epoch/sequence order—not action versions or acknowledgment heads—controls projection installation, including same-head controls and assigned-null rollback. The original read-only9.4 decoder was extended by the current card/procedure/action presentation below; it still retains only strictly validated viewer-authorized fields. New validated game/branch routes invalidate the old agreements widget/draft, not server consent. The owner proposes first start with immutable expected-null/request ID persisted as a nonsecret intent before emission; unavailable attachment never proves empty assignment, and accepted/duplicate acknowledgment always obtains a new baseline. Existing Socket.IO client is promoted from dev to runtime; loopback Vite adds certificate-verified HTTPS/WSS proxying with unchanged Origin/cookies and drained upgrade teardown. No server wire/projection/schema/game-rule contract changes. See `browser-client.md` for exact verified/deferred and loss-instrumentation boundaries.

Stage 9.5 extends the browser stream boundary with validated own hand/closed-stump data and scoped D002 current disclosures. `GameStream` anchors relative reveal durations to monotonic receipt deadlines, caps same-running-timer updates and resets on suspension/epoch/rollback; `GameConnection` schedules removal independently of rendering and never submits expiry commands. Fresh draw-actor feedback is separate from authoritative state and disappears on resync; no action face/history memory is added. `DealingView` renders only own faces, closed backs and the current public reveal. Draw acknowledgments change feedback only; pending draws use confirmed routes without turn inference, are invalidated by rotated streams and are never automatically retried or persisted. No authoritative implementation, protocol/schema, dependency or game-rule change is needed. See `browser-client.md` for verified 2/4/8-seat dealing and the real-server versus fixture boundaries of implemented dealing, penalty and ordinary play.

Stage 9.6 extends that client boundary with own-only penalty reservations and fresh donor/recipient-only transfer feedback. The stream validates penalty identity/eligibility/own-card references and anchors running timers monotonically, freezing/resuming projected remainders without local authoritative consequences. `GameConnection` owns the in-memory procedure-keyed selection and captures existing penalty intents under the same single-pending-command/receipt/ack lifecycle; resync/rollback/route changes invalidate drafts and old acknowledgments. `PenaltyView` uses native selection plus explicit reservation/refusal, and `RemainingTime` supplies reusable display-only countdown presentation. Only committed state moves cards or confirms reservations; fresh transfer faces are bounded current-action feedback, not replayable memory. No authoritative server/projection/protocol/schema or dependency change is introduced. See `browser-client.md` for real pregame/later-penalty evidence and the explicitly wire-only interrupted-round setup.

Stage 9.7 adds validated ordered public table/round context and bounded current-action play/take/open/violation feedback. `GameConnection` routes the existing three ordinary intents through its single-flight/receipt/ack lifecycle without turn, beat or opening-right inference or optimistic movement. `DealingView` supplies own-hand/stump buttons and `PlayView` presents table, server round context and the approved actor-only peek notice. A fresh peek binds to its resulting own penalty; dismissal, penalty end/change, suspension and resets erase it with no timer/replay/persistence. Existing phase-string summary callers are preserved; no server projection or wire change is required. Browser coverage explicitly separates two real gameplay integrations from five deterministic engine/projector wire-fixture cases for late scenarios; see `browser-client.md`. Drag and additional workflow responsibilities are implemented by their separate adapters below, not by the pure play-intent boundary.

Stage 9.8 adds an intent-only `CardDrag` adapter and `useCardDrag` integration at the common connection view. Captured pointer release invokes the existing draw/play methods; source-only pointer capture/touch styling and a temporary destination strip never move or reveal cards. Contact cohorts/per-pointer click suppression prevent cancelled or post-drag clicks from issuing another command. Every client publication synchronously invalidates gestures before replacement rendering, including same-head stream changes; busy/DOM/lifecycle cancellation stays separate from authoritative state and penalty selection. No new wire/reset field, retry buffer, dependency or authoritative architecture is introduced. See `browser-client.md` for real versus synthetic fixture and touch verification boundaries.

Stage 9.9's operator-approved shared-controller extension distinguishes lobby attachment from game projection permission: resync unavailable/unauthorized need not discard a socket that can still request freshly authorized chat. No second presence-bearing socket is added. `LobbyChat` owns bounded allowlisted pages, an independent BigInt-safe history cursor and one immutable in-memory uncertain post reference; `LobbyChatView` renders exact text/original author/context with explicit posting, paging and retry. All requests use the existing singleflight/nonce/fencing lifecycle, and chat heads never become authoritative game heads. No new server endpoint, live push, outbox/storage format, dependency or game-rule change. See `browser-client.md` for mounted-memory-only retry and real versus injected-denial test boundaries.

## Atomic automatic consequences

`decide` expands a user command into one action batch containing its automatic consequences. Empty-handed pickup chains, penalty start, and penalty completion are recorded as events in that batch. The runtime must commit and broadcast the complete batch, never an intermediate state or an independent rollback point inside it.

Round completion and finalized exits are deterministic consequences of the completing card event. Stump-opening rights use the eligible round number internally, but repetition equality normalizes entitlement availability instead of hashing absolute round numbers.

Penalty choices reserve a donor's selected card until the procedure completes; then transfers are applied together. Normal play is suspended throughout, so cards cannot be spent concurrently. Responses use own-property lookups: a valid opaque seat identifier must not be confused with an inherited JavaScript property.

Private stump peek knowledge is stored separately from the card's physical location. Illegal peeking does not transfer the stump into the hand. Raw peek data and repetition keys remain server-only.

## Claims, evidence references, and withdrawal

- Claim records form an ordered ledger. The first unresolved record starts a vote; later accepted records wait without restarting the current timer. Penalties caused by a verdict finish before the next claim vote starts.
- Engine commands carry a canonical evidence reference and scope. These are **trusted internal inputs**: Stage 8.11 resolves chat/action IDs, authors, original scope, and active-branch provenance from server-owned history inside one runtime queue job. A browser must not be allowed to relabel an old message as a current episode.
- Spoken episodes use explicit stable keys; equivalent prose is not machine-deduplicated. Players settle disputed spoken identity socially, as specified.
- Automatic violations are immediately recorded as handled action incidents. Reporting one again does not create a second punishment. Reusing a resolved, tied, withdrawn, or still-pending claim's incident key is rejected.
- A claim vote includes active seats except the accused. Withdrawal consent includes active seats except the claimant, including the accused. The runtime blocks ordinary commands during absence and records timer suspension; the engine does not infer live socket presence.
- Withdrawal pauses an active ballot with its exact remaining milliseconds. A denial or timeout restores those ballots and that remaining duration; a queued claim whose vote has not started gets a fresh timer only when it actually starts.
- A deferred dealing verdict can still be withdrawn before its punishment starts. A request queued behind another procedure is honored before the matching deferred punishment; other punishments are not interrupted.
- During the last-card reveal, accepted claims freeze the reveal timer until the full claim queue is drained. Resumption is an explicit event; replay never obtains fresh time.
- Claim ledgers, automatic incident keys, and punishment-start markers are rollbackable state. The separately persisted lobby chat is retained across rollback, with its original author and branch/scope context; Stage 8.11 validates that provenance rather than trusting browser-supplied labels. Nested ancestor prefixes remain valid only up to every retained cutoff; abandoned messages cannot be relabeled.

The approved additive `GameRuntime.dispatchClaim` accepts a server-bound unresolved request and bounded trusted resolver. Authentication and accepted-receipt lookup precede new resolution; stored canonical commands retain their original scope without a new durable request ledger. Resolver captures are detached committed history/branch/state data, never browser payloads. Infrastructure failures are sanitized without faulting gameplay. The host supplies lobby-scoped immutable chat lookup without re-entering either queue. Successful first leads belong to the new round; final round actions retain the pre-action round scope. No gameplay rule, protocol DTO, checkpoint or persistence format changes.

## Authenticated owner history and rollback — Stage 8.12

Reuse existing `runtime.observe` and canonical rollback dispatch rather than adding another runtime mutation seam. Host-owned concrete history is captured at a healthy committed queue point; owner projection and ordinal resolution never read an in-flight draft. Observe then dispatch preserves exact expected head and uses optimistic rejection if a timer/play/closure intervenes. Stable ordinal source branches reconstruct accepted retries across forks/recovery without a new ledger or persisted format. Transport checks immutable owner independently of rollbackable state and reauthenticates before cached receipts and history emission.

The operator approved public `rollback-notice` envelopes with actor seat and ordinal target/result only. Host publications synchronously select that safe sidecar from the fresh committed audit; all recipients still require current-match authorization. Notice precedes rollback action/state under a rotated stream, including null-state rollback with no action pair. No owner history/raw controls are broadcast, no private observations replay on retries/recovery, and no reliable outbox is added. Prepared history uses existing queue/frame bounds and receipt-time generation fencing. Historical-game routing, chat/start/UI remain excluded; rules/runtime/persistence formats are unchanged.

## Authenticated retained chat — Stage 8.13

The operator approved a bounded optional storage admission hook inside postChat's existing observation, before message lookup/insertion. Do not authorize outside the queue then nest/reenqueue postChat: that is racy or deadlocks. Host selects the current runtime under existing serialization and standalone storage only when no game exists. Admission denial/failure changes no chat row and does not fault gameplay. Independent chat transactions keep original committed context; no runtime/checkpoint/migration format changes.

Approved chat identity is `(lobbyId, messageId)` bound to exact author session/seat/text; requestId correlates responses, not a durable request ledger. Lobby membership alone permits posting/history even outside the current match or without human control, but never grants card/state visibility. Existing builders redact author sessions. Request/response pages use an actual serialized ordered-prefix budget; no text normalization/truncation or row skipping. Prepared delivery reauthenticates and suppresses cancelled history without disconnecting healthy participants. Post replies retain immutable old context across rollback/handoff/resync. Live push, UI, start and lobby admission remain excluded.

## Canonical authenticated match starts — Stage 8.14

The operator approved additive optional start/handoff admission hooks, with no new persistence or wire format. One host queue job reauthorizes original owner/socket before durable canonical receipt lookup. Exact original actor/expected head identifies retries; stored configuration settles them before preparing new IDs/roster. New intents validate routing/finished head and durable owner-first roster. Existing SQL lobby lock rechecks roster after preparation; no client configuration or second writer is permitted.

Storage reauthorizes before lookup and first-match transactional admission. Successor admission runs inside the old runtime queue before rollback closure, outside mutation/fault/publication. Denial/authorization failure leaves old closure/state/session/receipts unchanged; private preparation is disposed. Known denial must return false to downstream gates, while infrastructure exceptions stay unavailable. Post-admission commits drain atomically, then transport reauthorizes bounded allowlisted acknowledgment delivery. Existing adoption/observer rebinding provides state-only baselines, not replayed private observations. Readiness/house-rule/minigame/UI/lobby admission policies remain explicitly deferred; do not treat this bounded endpoint as the final start workflow.

## Settled-action repetition (D001 resolved)

Repetition is checked after all automatic consequences of an accepted gameplay action settle, including states inside a round. The explicit `repetition-checked` event is part of the same atomic batch; intermediate pickups, pending procedures, and retries are not extra occurrences.

The key includes phase, ordered table, participants, fixed round target, current turn/next leader, cards, trump, and normalized opening rights. It excludes time, hand order, absolute round numbers, chat, and history metadata. The rollbackable occurrence map and `lastRepetitionKey` prevent unchanged no-op procedures from counting again.

An in-round draw preserves the physical card locations, opening-right metadata, and completed-round count. Terminal-state invariants therefore permit a nonempty table only for a draw. The six-action reproducer and the previously looping five-seat match are now passing regression tests. See `docs/open-decisions.md` for the approved decision.
