# ADR — Shared immutable transport captures

**Status: approved and implemented through increments1–5; Stage10.9 acceptance complete.** Sequence: (1) immutable committed-capture contract/race-free registration; (2) entry-level fanout/per-peer handles; (3) state-root sharing/accounting/lifetimes; (4) fairness/preparation/backpressure/resets; (5) genuine acceptance/capacity. Adopt the separately approved coupled8MiB source/publication,32MiB peer debt,32MiB/game,256MiB/global defaults. Historical candidate quotas/failure evidence are [archived](archive/architecture-and-transport-history.md), not current defaults. Compression investigations remain closed; Stage11 is untouched. [Acceptance evidence and limits](stage-10-acceptance.md) records final gates and operational boundaries.


**Owner:** the approved private capture timing/ownership/resource decisions below. Read these for capture changes, not for ordinary UI work. Original migration checkpoints, root-cause experiments and initial candidate quotas are in [historical evidence](archive/architecture-and-transport-history.md#shared-capture-migration-checkpoints). The [Stage10 report](stage-10-acceptance.md) owns final acceptance metrics/gates.

## Approved private capture-timing amendment (increment4)

The operator approved scheduled construction outside authoritative queues. `dispatch()` may resolve before the new immutable capture seam has delivered its update. Captures remain post-commit, transitively immutable and ordered; registration resolves only after an action-free baseline barrier, with no missed intervening update or replayed history. Consumers must synchronize on capture delivery rather than use dispatch completion as that barrier.

Narrow rollback sidecars must be captured synchronously at the committed point before later mutations; asynchronous delivery must not reread mutable history to reconstruct them. Pending source ownership must be admitted and bounded before retaining scheduled work. Overflow fails delivery closed without rejecting committed gameplay. Cancellation retains active reservations until settlement. Legacy `read()` and detached `subscribe()` contracts remain unchanged. Moving work to a later callback alone is not proof of bounded allocation or event-loop fairness; construction, traversal and source retention require separate regression evidence.

## Historical motivation

The per-subscriber clone/retention investigation and rejected candidates are preserved in [the original root-cause record](archive/architecture-and-transport-history.md#original-capture-root-cause). It is closed; this pointer does not authorize another transport redesign.

## Alternatives

| Option | Trade-off / decision |
| --- | --- |
| Current per-subscriber copies | Mutation isolation is simple, but duplicated graphs and sizing scale with peers. Retain detached APIs where promised, not this delivery ownership. |
| Shared immutable captures + peer handles | Removes subscriber copy multiplier; requires enforced immutability and explicit lifetimes. **Recommend first.** |
| Structural sharing | Reuse proven identical state roots, immutable cards and unchanged components. Audit ownership before borrowing engine roots; do not change persistence. **Add narrowly.** |
| Persistent repetition-map redesign | May reduce dictionary copying across versions; broader replay/serialization migration. Defer; never prune repetition counts or use a mutable shared Map. |
| Delta capture storage | Adds baseline chains, reconstruction and fork-dependent retention. Last resort if simpler sharing is insufficient. Compression is not assumed. |

## Approved ownership architecture

1. **One capture owner per live game entry.** Add a trusted committed-capture seam and entry-level fanout, preserving existing detached reads/subscriptions. Do not simply delete generic subscription cloning.
2. **Own and freeze once.** Publish a transitively immutable capture only after persistence. Never expose/freeze a mutable draft. Register observers with an ordered action-free baseline and no missed transition or replayed private observation.
3. **Canonicalize by provenance.** Reuse state roots across action-after, final snapshot and next action-before only within the same writer epoch/game/branch/version. Same-head runtime controls remain publication-specific. Head equality alone cannot intern arbitrary caller data; inconsistent content fails closed. Keep every original replay field and existing `projectAction` validation.
4. **Queue handles, not copies.** Each peer retains its own cursor, authorization, generation, branch, sequence, receipt and deadline. Keep fresh credential/participant/expiry checks, current reveal suppression and projection/emission at the existing late authorized boundary. Never share viewer-specific payloads across seats.
5. **Release explicitly.** Owner and queued/in-flight handles pin captures. Release completed pairs when nobody needs them. Cancellation invalidates delivery immediately but retains charges until active work settles. Final release removes store references; GC/RSS reclamation is separate.
6. **Preserve no-gap semantics.** Overflow disconnects/resets the affected stream; never skip an action and continue. Resync is a fresh authenticated state-only baseline. Delivery pressure must not block authoritative queues or undo committed gameplay.

## Current resource bounds

The operator-approved coupled defaults are8MiB source/publication,32MiB peer debt,32MiB/game and256MiB/global. Counts, framing, ingress and deadlines are unchanged. The original accounting design below is retained with only its superseded candidate numbers/timing tense brought up to the already-approved adopted configuration; original wording remains [archived](archive/architecture-and-transport-history.md#original-candidate-resource-design-and-migration-risks).

- **Shared payload:**256MiB process-wide,32MiB/game,8MiB/publication; at most8 capture-active games. Cache conservative root weights including keys/strings/arrays and metadata. Charge each canonical root once while retained. Visit aliases once within a root; conservatively charge shared descendants again across distinct roots, avoiding a complex per-object accounting system. This is not physical-heap accounting.
- **Peer debt:** cache a publication's metadata plus distinct root weights once, rather than expanded JSON aliases. Sum those charges across each peer's queued/in-flight publications, even where adjacent publications share roots. Retain32MiB logical debt and64 jobs/peer; sharing does not itself prove this is adequate. Cap64 publications/game and2,048 handles globally. Keep32-message/256KiB outbound limits and2-second receipt timeout; use the separately tested5-second queued-age cutoff, updated from2 seconds by the [approved localized voting-burst correction](evidence/stage-11-shell-wip/delivery-budget/correction/README.md). This changes only queued waiting tolerance, not per-packet receipt timing, resource caps or cancellation/settlement accounting.
- **Construction:** reserve a game/job slot and8MiB allowance before construction; one construction globally. Pending sources consume the same store budget. If source ownership cannot be bounded before asynchronous work, fail delivery admission. Freeze/size in bounded scheduled work, not an unbounded runtime callback. Keep construction overlap charged until temporary references disappear; finalize to cached root charges. Native/clone scratch remains separately measured headroom.
- **Lifetime:** pending, queued, active and invalidated-but-unsettled work occupies quotas until settlement. Final root-owner release removes its charge. An empty delivery store releases its game slot even if gameplay remains live. A ninth game's delivery is denied while eight slots are occupied—not its authoritative commands. Denied existing streams reset/disconnect.
- **Pressure/fairness:** within an overloaded game, disconnect the peer pinning the oldest queued capture first (stable peer-ID tie break). Do not evict unrelated healthy streams. Schedule ready games/peers round-robin. Bound authorization/projection preparations by spare DB pool capacity after writer leases and a control/recovery reserve, one/peer; release that shared slot after emission submission, **before receipt wait**, while retaining capture/output charges. This requires separating preparation from receipt lifetime, not wrapping existing `outbound.prepare` with a long-held semaphore.

Actual heap/native/RSS headroom requires measurement. Neither payload weights nor the rejected128MiB codec trial establishes a hard memory limit. Deployment admission/OS limits need a separate decision if a hard process ceiling is required.


## Risks and deferred scope

The completed migration sequence was immutable capture/registration, entry-level fanout/handles, canonical roots/accounting and real multi-match validation; its checkpoints are historical, not instructions to repeat them. Preserve DTOs, game/bot rules, persistence and full replay checks. Persistent maps/deltas require a later ADR.

Risks: mutation crossing viewers, registration races, incorrect same-head control deduplication, premature/double release, slow peers pinning history, expensive sizing/freezing, and host queue/authorization throughput remaining the bottleneck. Sharing reduces allocation; it does not guarantee delivery capacity.


## Acceptance criteria

- Raw capture allocation stops scaling with subscribers; proven roots are reused without lost replay data. Existing detached APIs retain isolation.
- Actions remain ordered or the peer explicitly resets. Registration, authorization/receipt cancellation, rollback, expiry/revocation, recovery and successor races release every reference exactly once. Hidden faces/repetition keys never enter wire/errors.
- Genuine mixed2/4/8 matches finish using production runners, including multiple deterministic8-seat seeds; Chromium replacement/handback passes. No trusted finishing or human driver acting for bots.
- Validate at least two concurrent8-seat matches, eight-game saturation/ninth-game denial/slot recovery, bursts, delayed authorization and withheld receipts. Report useful throughput, disconnects, starvation, queue age, unique roots, temporary allocation, CPU/event-loop and post-drain retention. Disconnecting everyone is not capacity success.
- Independent review and full database-enabled repository checks pass. Only the original10.9 criteria can close Stage10; this ADR cannot.
