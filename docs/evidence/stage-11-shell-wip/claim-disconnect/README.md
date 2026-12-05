# R4 prerequisite — eight-seat claim-disconnect diagnosis

**Reproduced and narrowed; not fixed, not Stage11/R4/R7 acceptance.** The user authorized the next dependency-ready increment after MVP-06 acceptance. This bounded investigation addresses the previously recorded [MVP-03b49/50 qualification](../penalty-centered/README.md), not accepted penalty/wood/card presentation. No production change is delivered.

## Established findings

The unchanged real UI/HTTPS/PostgreSQL test submits two explicit spoken claims, then seven eligible voters answer the first ballot concurrently. In failing2/4/8 sequences, the eight-seat test loses its FIFO ballot baseline and participants disconnect/pause. An isolated eight-seat pass does not diagnose or fix it.

Temporary metadata-only server probes established the terminating path: **a queued publication's2000ms `QueuedDeadline` expires**, invoking `PenkyTransport.#stop`. This is the existing fail-closed guard, not evidence of a receipt-nonce error, authentication denial or capture/packet byte overflow. In one timing run, a receipt timeout appeared roughly2s **after** queue expiry had already closed that stream; it is not the initiating cause.

Timing probes showed cumulative queued preparation ages approaching1.9s, individual receipt waits of hundreds of milliseconds (up to approximately947ms in the timing run), and material time between final credential lookup and entry into runtime observation. In the stage run's171 recorded preparations whose combined measured stages were at least50ms, median name lookup was1.64ms, credential lookup8.67ms and host/current-entry/observation wait109.17ms (max295.52ms). These are **selected, instrumented samples across the2/4/8 sequence**, not global latency percentiles, exclusive scheduler time or a physical performance guarantee. The host-wait interval includes current-entry/database lookup plus host/runtime queue waiting; it does not identify a single exclusive bottleneck.

Code inspection and independent read-only review confirm:

- Each publication's age starts at enqueue. Later publications age while earlier action/state packets complete preparation and receipts. The age guard is canceled when actual preparation starts, with a new age budget for each subsequent packet. This matches the approved [transport contract](../../../transport.md#fair-preparation-and-queued-age--migration-increment4).
- Receipt waiting is outside the preparation permit and authoritative queues. No concrete permit leak, missing deadline cancellation, cyclic wait or broken accounting was established in these inspected paths.
- Publication emission calls `host.withCurrent`, sharing the serialized host tail with gameplay and then entering `runtime.observe`. That is a confirmed scheduling dependency, **not proof of a lifecycle defect** or authorization to bypass it.

The observed guard expiry is causal for the reproduced disconnects. The contribution of each wire-slot, scheduler, SQL, host and runtime wait is not fully isolated. Do not claim the guard is broken, that every real eight-seat game fails, that earlier native-discard timeouts have the same cause, or that a later passing rerun resolves this blocker.

## Delivered diagnostic change

Only `tests/browser/claims.spec.ts` changes. The existing manual-claim cases reuse `watchBootstrap`'s bounded allowlisted recorder (at most80 entries per page,2/4/8 pages). On a behavioral failure, the test logs connection/paused summaries and writes/attaches `claim-metadata.json` before closing contexts, then rethrows the original failure. Diagnostic errors cannot replace that failure. No raw frames, receipt nonces, credentials, hidden faces, vote choices or procedure payloads are archived.

All original claim/evidence/FIFO/own-only ballot/deduplication assertions, simultaneous voter flow, production limits and test deadlines remain unchanged. No gameplay, UI, server/protocol, serialization, persistence, authorization or delivery-policy change. All temporary runtime probes were removed; `src/server` is byte-for-byte unchanged from the starting commit.

## Executed checks and qualifications

| Run | Actual result |
|---|---|
| Isolated8-seat case with stop/catch probes | **1/1 passed**, [log](diagnostic-first.log); no fix claim |
| Ordered2/4/8 cases with stop/catch probes | **2 passed/1 failed**, [log](diagnostic-sequence.log); all8 stops in that failed case came from queued-publication expiry |
| Receipt/preparation timing probe | **2 passed/1 failed**, [log](diagnostic-timing.log); queued age reached1.9s; queue-expiry stops preceded the later receipt timeout |
| Name/auth/host-observation stage probe | **2 passed/1 failed**, [log](diagnostic-stages.log); stage timings above, queued-age failure retained |
| Probe-free current-tree sequence | **2 passed/1 failed**, [log](current-tree-sequence.log); claimant disconnected and remaining observers paused during FIFO checks; failure-state summary recorded |
| Final diagnostic test-only tree | **3/3 passed**, [log](final-diagnostic.log); runtime unchanged, so this is an intermittent pass, **not a fix or clean R4 gate** |
| Repository gate | **591 Node passes/18 explicit DB skips**, [log](check-final.log); format/lint/types and both builds passed. Existing>500KB bundle warning remains |

The first failure-only attachment attempt checked test status from `finally`; it did not retain the desired record in those runs. It was replaced with an explicit catch/rethrow. The probe-free failed run exercised that catch and recorded the status summary/attachment, but its body-only attachment was not persisted by the list reporter. The final helper therefore writes an explicit output file before attaching, using the existing bootstrap-diagnostics pattern. Its final3/3 run did **not** execute that last failure-file branch. Do not claim a retained full packet-metadata artifact or add a link to a nonexistent JSON file; the durable logs above contain the established findings.

The original claim case is an existing observable regression: it failed before any proposed runtime fix, and remains uncorrected. No fake green implementation or weakened test is supplied. Full claims/50-case penalty-related browser/transport/destructive standalone PostgreSQL/stage-exit gates were not run because the acceptance blocker is still open; the targeted cases do use actual HTTPS/PostgreSQL, not fixture game messages. Node DB skips are not DB verification.

Independent causal review found no established accounting/lifecycle defect and confirmed intentional queued-age enforcement and the shared host scheduling dependency. Final diagnostic/documentation review found no issues for this diagnostic/checkpoint increment only; the blocker remains open. Reviewers ran no tests. All122 local file-link targets and `git diff --check` passed. Stored terminal logs normalize trailing whitespace only; numeric evidence and failure qualifications are unchanged.

## Environment

Started at `698bbc4`, clean `main` tracking `origin/main`. Docker was unavailable; Docker Desktop was started, then a new task-owned PostgreSQL18 `penky-r4-claims-test` / `penky_r4_claims_test` was created on loopback55440 with volume `penky-r4-claims-test-data`. SQL confirmed database identity/PostgreSQL18.7 before runners. No old containers/databases/accounts/matches were started, reset or deleted. Mutating runners were serial. Final task Node/Playwright process check was empty and SQL reported zero other client connections. The task container is stopped (`Exited(0)`), volume retained.

## Approval boundary and exact next action

**Stop before changing production delivery behavior.** No safe local correctness fix is established. Raising queued age/receipt timeouts, weakening FIFO/receipt assertions, skipping snapshots/actions, caching authorization or bypassing serialization would alter approved bounds/guarantees and is not authorized by this diagnosis.

Request approval for **one bounded delivery-path design/proposal increment**, not blanket architecture implementation. Keep2000ms queued age and receipt guards, resource accounting/caps, exact ordered action/state delivery, emission-time fresh authorization, runtime serialization, writer/branch/reset fences and atomic durability intact. Use correlated per-peer/publication stage timing if necessary to distinguish wire-slot/scheduler admission from current-entry lookup/host/runtime waiting before proposing an exact seam change. Any necessary architectural/public-contract change returns for explicit approval before implementation. Do not repeat the broad historical investigation or use bare reruns as a substitute for diagnosis.

The claim blocker, MVP-03 broad gate and final R4/R7/human whole-shell acceptance remain open. No Stage11 completion, Stage11a or release advancement.
