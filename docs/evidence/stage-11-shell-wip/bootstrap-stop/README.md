# R2 initiating stop path — queued-publication age expiry confirmed

**Diagnostic checkpoint, not a fix or R2 acceptance.** This continues the [captured-disconnect investigation](../bootstrap-race/README.md). The next approved question—what initiates the socket stop—now has direct evidence for two reproduced literal-Paused bootstrap failures. The underlying reason work waited too long remains unresolved; no production change is justified yet.

## Confirmed sequence

The first run used temporary bounded **in-memory** server probes rather than printing every lifecycle event. Existing bootstrap metadata and a separate server probe were written before context cleanup, then copied outside disposable output before the next runner. The original assertions, actions, limits and deadlines were unchanged.

| Failure / retained evidence | Initiating event | Subsequent events |
| --- | --- | --- |
| Eight-seat pickup bootstrap: [server probe](pickup/bootstrap-server-probe.json), [viewer metadata](pickup/bootstrap-metadata.json) | Seat2/page1: `PenkyTransport.#publication`'s enqueue-time queued-publication deadline callback calls `#stop`; one publication remains queued. Recorded server time1796115127988 | Engine.IO forced close3ms later; receipt promise reports timeout1095ms **after** the stop. Other pages stay observing/Paused, projecting that same seat absent |
| Eight-seat presentation bootstrap: [server probe](presentation/bootstrap-server-probe.json), [viewer metadata](presentation/bootstrap-metadata.json) | Seat6/page5: the same queued-publication expiry callback calls `#stop`; one publication remains queued. Recorded server time1796115315443 | Forced close2ms later; receipt promise reports timeout895ms **after** the stop. Other pages stay observing/Paused, projecting that same seat absent |

Generated source-site stacks in both captures identify the deadline created in `PenkyTransport.#publication` (current uninstrumented `src/server/transport.ts:1192–1194`), via `QueuedDeadline`'s timer (`src/server/queued-deadline.ts:20`). This is the publication's initial queued-age path, not the later-per-packet rearm, ingress rate-limit path, credential scan or receipt-failure callback. The trusted default queued age and receipt timeout are both2000ms; no configuration override was added. The captured timestamps are diagnostic server wall time, not gameplay clock authority or exact monotonic deadline measurements.

**The later receipt timeout is not the initiating stop in either capture.** Do not infer that it caused the earlier deadline expiry. The first probe did not record emission/ACK/preparation timing, so it cannot distinguish prior transport-credit waiting from scheduler/auth/observation preparation delay. Nor does it establish whether this is a product defect or test-host scheduling pressure. Different seats lost their sockets; do not continue treating this as owner/page0-specific behavior. A shared cause for every older failure remains unproven.

## Bounded follow-up and limits

A second temporary probe added only send type/sequence/time, receipt-result boolean, and generic browser ACK-frame/send/receive order/time. It never retained nonce values or frame payloads. That run passed45 cases and produced **no failure timeline**, so it did not establish the source of queue waiting. Diagnostic overhead can change the reproduction; a pass is not a fix and does not disprove the first capture.

All temporary edits to `src/server/transport.ts`, `tests/browser/fixtures.ts` and `tests/browser/dealing-helpers.ts` were removed. Central `git diff --quiet -- src tests` confirms those trees match `10a1f52`. No public diagnostic seam/global, application/test behavior, assertion, timeout, rate/quota, protocol, persistence, dependency or renderer change is published. TDD implementation remains gated on a demonstrated defect and an observable regression test; do not fabricate a fix merely because a deadline fired.

## Commands and verification

Both serial browser runs used the real HTTPS/Socket.IO/PostgreSQL composition, one Chromium worker, no retries. Reconfirmed the task-created disposable PostgreSQL18 `penky-shell-test`: loopback55434, `penky_shell_test`, fixture credentials/tmpfs. Started the existing container; browser fixtures migrated explicitly. No shared/valuable database was used. With its `PENKY_TEST_DATABASE_URL` set, the diagnostic prefix command was:

```sh
node node_modules/@playwright/test/cli.js test \
  'tests/browser/table-(click|dealing|discard|drag|hand|pickup|play|presentation).spec.ts' \
  --grep-invert 'large private hands remain|WebGL initialization failure' \
  --workers=1 --max-failures=2
```

| Retained log | Actual result |
| --- | --- |
| [In-memory stop probe](memory-probe.log) | **43 passed,2 failed**, plus runner-level max-failure-stop error. Pickup and presentation eight-seat bootstraps received Paused at the unchanged Running assertion before scenario installation. Both pre-cleanup captures retained above |
| [Credit-timeline probe](credit-probe.log) | **45 passed** with the additional temporary diagnostics. No fault timeline; not a probe-free full58-case acceptance gate. The previously stalled native-discard case passed in both runs, but no fix or universal resolution of that earlier observation is established |
| [Final `npm run check`](check.log), after removing probes, without DB environment | Passed format/lint/types,572 Node tests/9 explicit DB skips and both builds. Chunk warning965.61KB unchanged. `git diff --check` and source/test identity checked centrally |

No dedicated destructive `test:postgres`, full58-case gate, human/native-device/AT/other-engine acceptance or R4/R7 closure is claimed. Vite socket-reset/ended-socket output remains qualified; it is not tied to the initiating failure. The task-created container is stopped, not removed; no task app/dev/test runner remains. The unrelated `AGENTS.md` language-policy change is preserved outside this increment.

## Review and next dependency-ready increment

Focused independent evidence review found **no confirmed issues** in stop-path interpretation, seat correlation, timing qualifications, privacy, executed results or acceptance boundaries; it independently confirmed no source/test working-tree delta against `10a1f52`. Review was read-only without runners or independent reproduction. Exact generated-line offsets from the removed probes could not independently be reconstructed from retained artifacts; callsite interpretation also uses central source/probe inspection. Local documentation-link targets and `git diff --check` passed centrally. This is diagnostic-checkpoint review, not whole-shell or Stage11 acceptance.

**Next:** establish why the identified publication waits beyond its queued-age budget. Correlate bounded server emission/receipt/preparation milestones with generic browser receive/ACK-frame timing on an actual failure. Never retain payloads, credentials or nonces; generic ACK count alone is not proof of a matching receipt. The richer probe's passing run supplied no failed timeline, so do not treat it as an explanation or accumulate bare prefix/isolated passes. Once the waiting path is demonstrated, add a failing observable test at its existing boundary, then make the smallest contract-preserving fix. Do not raise limits/timeouts, weaken Running, suppress required resync, replace real bootstrap with trusted state or advance to R3. Keep the earlier native-discard observation qualified until its relevant gate is clean. Stop for approval before a necessary significant architecture/public-contract change.
