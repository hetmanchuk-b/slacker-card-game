# R4 delivery budget — bounded experiment and proposal

**Historical proposal; subsequently approved and implemented in the [localized correction](correction/README.md).** The experiment/results below remain unchanged evidence, not the current production default. At proposal delivery, production remained unchanged. User approval superseded the previous diagnosis's instruction to preserve2000ms for this diagnostic experiment. Scope: evaluate a temporary5000ms queued-age budget against the original legitimate simultaneous-vote scenario, then stop for implementation approval. No architecture, protocol, receipt timeout, cap, authorization, persistence or gameplay change is delivered.

## Recommendation

Approve **only a localized default `delivery.queuedAgeMs` change from2000 to5000ms**, with its focused regression/contract update and verification below. Keep the existing configurable seam, per-packet deadline semantics and fail-closed reset. Do not redesign scheduling, bypass host/runtime serialization, cache authorization, skip/coalesce actions or increase receipt timeouts/caps.

Evidence supports an overly restrictive queued-age cutoff for this finite browser voting burst: one successful5000ms run needed2247ms of queue wait; both2000ms controls failed through queued-age expiry. Both5000ms runs delivered the full unchanged scenario, with maximum publication completion2448ms, seven publication jobs/peer, unchanged588366B peer debt and zero ledger after shutdown. This is not evidence for a5-second service-latency target or unlimited healthy throughput.5000ms is the bounded candidate tested, not a proven minimum or a universal safe capacity guarantee.

There is real delivery cost: eight-seat publication completion p95 reached2353ms. The adjustment prevents a transient backlog from disconnecting players; it does **not** make delivery faster. Queue growth, delayed receipts or persistent latency near5s would remain unhealthy and must block adoption rather than trigger another limit increase. No safe localized correctness defect has been established to fix instead.

## Method and evidence

Base: `6a893576115d34968aa5c6a8cc901f309eaad1a4`, clean `main`. Reused [claim diagnosis](../claim-disconnect/README.md), its existing failure recorder, [Stage10.9 evidence](../../../stage-10-acceptance.md), scheduler/outbound/store seams and the existing `claims.spec.ts` manual spoken-claims cases. No broad campaign or long-match reprofiling.

Executed **four serial ordered2/4/8-seat sequences**, no retries:2000 →5000 →5000 →2000. Every sequence retained the original concurrent `Promise.all` voters, two explicit FIFO claims, own-only ballot/privacy checks, exact vote acknowledgments, abstention/no-punishment, final-head barriers and duplicate-episode rejection. No assertions, test deadlines, voter cadence or receipt behavior changed. The same reversible probes were present in all four sequences; only the candidate queued-age value differed.

Temporary bounded metadata-only instrumentation recorded numeric timings, counts and resources; no faces, tokens, receipt nonces, raw frames or ballot payloads. The [archived diagnostic patch](temporary-probes.patch) records exactly what was applied, **not a production feature**. It was typechecked, then completely removed; all five modified existing source/test files were restored byte-for-byte and the temporary module deleted. Production still defaults to2000ms.

| Sequence | Behavioral result | Queued-age stops,8-seat | Queue wait max,8-seat | Publication completion p50 / p95 / max,8-seat |
| --- | --- | --- | --- | --- |
| [A,2000](a2000.log) |2 passed /1 failed |1 /8 participants |1992ms, censored by expiry |709 /2256 /2400ms, survivors only |
| [B,5000](b5000.log) |3 passed |0 /8 |2247ms |1077 /2353 /2448ms |
| [C,5000](c5000.log) |3 passed |0 /8 |1960ms |965 /2081 /2268ms |
| [D,2000](d2000.log) |2 passed /1 failed |7 /8 |1982ms, censored by expiry |819 /1963 /2267ms, survivors only |

Each2000ms sequence failed the8-seat FIFO/procedure assertions after disconnects;2/4-seat cases passed in all four sequences. Observed8-seat queue-expiry disconnect frequency was8/16 participant exposures across2000ms controls versus0/16 at5000ms; **not an estimated production failure probability**. Each sequence also recorded one ordinary scenario-time stop consistent with the existing owner's first-start reconnect; this occurred in every2/4/8 case at both budgets and is not an additional queued-age failure. Raw stop counts remain in JSON rather than being silently reported as zero total disconnects. Teardown stops are labeled separately. Controls' expiry callbacks ran at2011ms (A) and approximately2003–2014ms (D); failing completion distributions omit canceled work and must not be compared as improved latency.

### Measurement definitions and limits

- `queuedAgeMs`: each deadline's creation to actual preparation start, including waiting behind earlier publications/receipts and wire/scheduler admission. The first deadline starts at publication enqueue; later action/state deadlines rearm as before. Expired work is recorded separately, not a successful preparation sample.
- `publicationCompletionMs`: server committed-publication fanout/enqueue to completion of its final state's **actual browser transport receipt**. This covers the delivery path end to end, not just command ACK or dispatch completion. It excludes command submission/SQL commit time before fanout, post-receipt rendering/animation and user-perceived click-to-paint latency. Per-packet enqueue-to-emission/receipt distributions are also retained.
- Timings/distributions cover the whole case (setup and cleanup included), not a specially isolated vote-only window. Samples cap at20000 per metric; none reached that cap. The two successful8-seat cases each recorded293 publication packets /151 completed publications. Quantiles use sorted samples at floor(n×p); no cross-run pooled percentiles or sums of unrelated stage quantiles.
- Memory/event-loop/CPU are the Playwright worker/server/Vite Node process, not Chromium, PostgreSQL or total-machine usage. Memory/store/pool sampling is20ms with additional event-point logical peaks; short-lived physical peaks can be missed. No forced GC. The worker also ran2/4-seat cases first; this is not an isolated fleet benchmark. Post-close zero is a settlement check, not evidence that all references drained before shutdown or that memory has a hard ceiling.
- Small instrumented local A/B/B/A evidence supports a narrow tuning proposal, not statistical certification. The earlier uninstrumented intermittent3/3 remains a non-fix. No new probe-free5000ms gate is claimed.

## Resources and retained bounds

Eight-seat measurements; full numeric distributions and post-close memory/ledger are in [A](a2000-8.json), [B](b5000-8.json), [C](c5000-8.json), [D](d2000-8.json). Corresponding `-2.json`/`-4.json` files retain the smaller-case measurements.

| Metric |2000ms controls A / D |5000ms experiments B / C | Existing bound / interpretation |
| --- | --- | --- | --- |
| Max peer publication jobs |7 /8 |7 /7 |64, active work included |
| Max peer capture debt |588366 /588366B |588366 /588366B |32MiB |
| Max wire packets / reserved bytes |2 /131072B in both |2 /131072B in both |32 /262144B; frame reservation65536B unchanged |
| Observed store bytes high-water |8510028 /8531518B |8510028 /8678326B |32MiB/game,256MiB/process; one active game; includes pending allowance |
| Store publications / handles / roots |9 /57 /8;10 /57 /8 |9 /57 /8 in both |64 publications/game,2048 handles globally;8 games;8MiB source/publication |
| Max completed receipt wait |1395 /973ms |1001 /975ms |2000ms timeout unchanged |
| Pool total / checked-out / waiting high-water |8 /8 /0 in both |8 /8 /0 in both |Pool max10, scheduler retains existing control/recovery headroom |
| CPU user+system / case elapsed |6.282 /17.523s;6.719 /19.015s |6.547 /17.412s;6.453 /17.669s |No controlled CPU regression or speedup established |
| Sampled RSS / heap-used high-water |561324032 /187899136B;602652672 /208496792B |577699840 /193753840B;629555200 /254364624B |Logical ledger is not a physical heap/RSS cap |
| Event-loop p99 / max |37.6 /71.0ms;36.7 /76.9ms |37.2 /61.1ms;35.8 /53.1ms |No seconds-long event-loop stall observed |
| Ledger after close |All six counters zero |All six counters zero |bytes,roots,publications,handles,games,constructing |

The larger budget did not increase observed peak peer debt or jobs here. It **can retain stalled queued work longer**, up to the unchanged count/byte limits; this increases exposure duration and is a genuine tradeoff. Physical memory fluctuated materially (5000ms RSS peak up to629.6MB versus602.7MB in controls). This is not proof of equivalence or a memory leak. Do not attribute those differences causally to the budget from these few GC-sensitive samples.

Stage10.9 measured a different workload: head-synchronized mixed matches (maximum packet waiting437.63ms), plus an independent short dealing burst with150ms delayed authorization and a withheld-receipt peer. Its working32MiB/256MiB bounds, adversarial isolation and exact delivery evidence remain relevant. They did **not** establish a2-second ceiling for today's eight-seat browser voting burst. Its530–560MB RSS profiles likewise are not a directly comparable process-memory baseline or license to loosen caps. Reuse its tests, not its workload as proof this regression cannot happen.

## Preparation bottleneck assessment

The new bounded timing split narrows the previous combined host/current/observe interval. Successful8-seat runs B/C:

| Measured interval |B p50 / p95 / max |C p50 / p95 / max |
| --- | --- | --- |
| Outbound wire-slot wait, after packet is offered |0.005 /55.9 /273.7ms |0.004 /55.9 /197.0ms |
| Shared scheduler admission wait |8.9 /59.9 /99.2ms |9.3 /55.6 /100.2ms |
| Seat-name lookup (action samples are near-zero no-op) |1.2 /23.3 /63.5ms |1.4 /21.7 /53.5ms |
| Credential lookup |4.7 /33.1 /74.0ms |4.8 /32.0 /71.8ms |
| Host serialized tail before current-entry lookup |95.0 /159.2 /308.0ms |85.4 /142.0 /231.5ms |
| Current-entry/database lookup |8.1 /48.0 /94.2ms |9.1 /47.5 /89.2ms |
| Combined host/current/runtime-observe wait |115.3 /188.0 /311.6ms |104.5 /158.6 /234.6ms |
| Whole publication-packet preparation through emission |133.6 /211.5 /313.5ms |121.4 /173.8 /237.1ms |

Host-tail/current lookup samples include other `withCurrent` callers (311 samples/run); publication-specific combined timing has293. These are not exclusive stage decompositions or proof of starvation. Low offered-packet wire waits do not negate backlog: a publication offers its next packet only after its prior receipt, while later **publications keep aging**. Receipt p99 was724/594ms, so cumulative finite waiting matters even though median receipt was3.8ms. Queue waits above2s can occur without any individual receipt timing out.

Serialized host waiting is material and larger than names/authentication on these samples, but intentional serialization/freshness is not a demonstrated bug. Current-entry SQL adds cost but is not the sole dominant interval. No concrete permit leak, missing cancellation, accounting defect or wasteful projection was found. There is no evidence-backed localized correction to recommend ahead of tuning. Further SQL/scheduler/runtime redesign or broad profiling is not justified by this proposal.

## Risks and focused verification after separate implementation approval

1. Implement only the5000ms default and owning contract text (`transport.md`, capture ADR's adopted operational bound), preserving independent2000ms receipt timeout. Retain explicit40ms age-test overrides and all caps. No new dependencies/configuration architecture.
2. Preserve and rerun the original ordered2/4/8 browser scenario on the actual default, first with the existing bounded recorder and then probe-free. Require all original FIFO/privacy/receipt/deduplication assertions; no retries, sequentialized voting or timeout changes. Reject unexplained disconnects. Retain latency/age/depth evidence rather than declaring victory from green assertions alone.
3. Run only the focused real HTTPS/PostgreSQL queued-age/final-state deadline, delayed authorization, withheld/invalid receipt, independent-sender burst/slow-peer isolation and active-cancellation/resource-release cases. In particular retain `queued age resets an idle reader before its independent receipt deadline` and `each later packet gets a queued-age deadline after the previous receipt settles`; the latter currently assumes the old default and must use an explicit2000ms fixture to preserve its existing lower-bound/lifetime assertions, alongside a separate check of the new default. Require an unresponsive receipt still to fail at2000ms, queued work still to expire without arrivals at its configured deadline, healthy streams to progress in order, and references to stay charged until settlement. Select by current test names, not an indiscriminate full transport campaign.
4. Confirm retained fresh-authorization/revocation, rollback/resync/epoch fences, privacy and recovery tests relevant to this constant; existing guarantees are unchanged, not reimplemented. Repository check plus independent focused review before publishing a production increment. Full R4/R7 critical/whole-shell gates remain separate and open.
5. Reject tuning as sufficient if the same finite burst leaves a persistent backlog, materially higher resource debt, missing delivery or near5s latencies/expiry. At that point return with correlated evidence for the exact local seam; do not automatically increase any limit. Delayed queued-work failure detection is the accepted risk to approve, not a new latency SLO.

Actual checks here: temporary instrumentation `npm run typecheck` passed; four targeted real Chromium/HTTPS/PostgreSQL sequences total **10 passed /2 failed**, with failures preserved above. No full repository/browser/transport/destructive PostgreSQL gates rerun for this documentation-only proposal. No R4/R7 clearance or whole-shell human acceptance claimed.

Independent read-only evidence/proposal review found no issues and approved this scoped proposal with notes: probe-free5000ms, actual-default regression coverage and focused security/recovery/isolation gates remain unverified. Reviewer ran no tests or experiments. Publication checks:12 numeric records validated against caps/zero post-close ledgers with no sample truncation;84 local Markdown link targets exist; diagnostic patch application check and source/test restoration check passed. No required production acceptance gate is waived.

## Environment, reproduction and stopping boundary

Node26.13.1, Windows, current Playwright Chromium. Reconfirmed task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, existing volume `penky-r4-claims-test-data`. Identity and zero other clients were checked before running; no other mutating runner overlapped. No unrelated database/container/account/match was reset, deleted or started. After the four sequences SQL again showed zero other client connections; container stopped, volume retained.

Diagnostic reproduction is deliberately reversible, not a permanent environment switch: at the recorded base, inspect/apply `temporary-probes.patch`, then run the following serially for A2000/B5000/C5000/D2000, keeping a confirmed disposable DB as required by [DB safety](../../../postgres.md):

```sh
PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55440/penky_r4_claims_test' \
PENKY_DIAGNOSTIC_AGE=5000 \
PENKY_DIAGNOSTIC_OUT='docs/evidence/stage-11-shell-wip/delivery-budget/b5000' \
npm run test:browser -- tests/browser/claims.spec.ts --grep 'manual spoken claims'
```

Restore every probe file and remove `src/server/delivery-investigation.ts` afterward. No timing logs/JSON contain raw private game data. The patch includes formatting-minimal temporary probes, not code proposed for merging. Stop here for approval of the localized tuning increment; no production/default/architecture change has been retained.
