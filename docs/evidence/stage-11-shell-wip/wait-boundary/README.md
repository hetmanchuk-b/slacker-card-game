# R2 bootstrap readiness — test-harness correction

**Bounded implementation, not whole-shell/R2 acceptance or production capacity certification.** Existing [queued-age captures](../bootstrap-stop/README.md) and [native-discard qualifications](../native-discard/README.md) remain retained. This increment identifies wire-credit waiting at a reproduced bootstrap failure, adds a public-boundary red→green regression and fixes only test-bootstrap sequencing.

## Observed wait boundary

The [instrumented prefix](prefix.log) reproduced the eight-seat dealing bootstrap failure before scenario installation: **44 passed/1 failed**. [Pre-cleanup wait snapshot](bootstrap-wait-probe.json), [authorized viewer metadata](bootstrap-metadata.json) and the [exact temporary diagnostic patch](temporary-probe.patch) are retained outside disposable output. The patch is evidence of removed instrumentation, **not instructions or code to reapply automatically**.

At the enqueue-time publication deadline, the affected socket was in `wire-wait`, with18 sends and17 receipts. Its current action/sequence18 had been emitted573.79ms earlier; preparation of that packet took15.81ms. The oldest queued publication was2009.33ms old, with four more queued behind it. These are relative monotonic diagnostic measurements. Thus **at that stop** it was waiting for transport credit, not executing preparation or waiting for a preparation permit. The current receipt had not itself reached its2000ms timeout. This does not reconstruct every earlier packet's preparation duration, explain why that receipt had not arrived, prove a renderer/environment cause, or establish one cause for every older failure.

The helper was issuing seven real socket-replacing resyncs after start. Each can publish pause/resume action+state batches to existing viewers. Waiting only for the newest seat's dealing baseline did not establish that earlier viewers had consumed those batches. Accumulating this manual-reconnect workload during test setup can hit the unchanged server's supported slow-reader reset policy; the bootstrap helper was not intended as an overload/capacity test.

## Small complete solution / TDD

`tests/browser/dealing-helpers.ts` still performs every original create/join/accept/connect/start/resync. After each resynced seat reaches Running, it now waits for **matching head version and Running on all previously observing viewers** before beginning the next resync. The final all-seat Running assertion is unchanged. These are stronger observable-state barriers, not sleeps, extra resyncs, retries, suppressed publications, trusted bootstrap, time advances or larger timeouts/limits. The helper does not assert that UI observation is a server receipt, nor promise delivery under arbitrary latency.

`tests/browser/bootstrap-readiness.spec.ts` uses eight real independent guests/contexts and the actual HTTPS/Socket.IO/PostgreSQL composition. A transparent proxy delays only the owner's generic outgoing receipt frames by400ms, forwards actual frames without fabricating or archiving their contents, and cancels pending timers on either-side closure/teardown. This leaves headroom for a single reconnect batch within the existing queued-age budget while unchecked batches can accumulate. It asserts all seats remain observing/Running with36 cards, **exactly two resyncs per seat, one start, no listed gameplay moves**, and that delayed receipts really occurred.

With the **original helper**, this400ms test failed at the unchanged Running check; with the barrier it passed3 focused runs and the fresh combined gate. The production server, renderer, rules, privacy projections, protocol, persistence and dependencies are unchanged. All temporary transport/fixture/helper probes were removed; only the readiness barrier and its new test remain in source/test paths.

## Executed checks — failures retained

All mutating runners were serial, one Chromium worker, no retries, using the reconfirmed task-created disposable PostgreSQL18 `penky-shell-test` (loopback55434, `penky_shell_test`, fixture credentials/tmpfs). Browser fixtures explicitly migrate; no shared/valuable DB was used. Commands use `PENKY_TEST_DATABASE_URL` for that disposable DB and the Node Playwright CLI.

| Evidence | Actual result / qualification |
| --- | --- |
| [Instrumented45-case prefix](prefix.log) | **44 passed/1 failed**, eight-seat dealing bootstrap. Captures above supplied the new wire-wait discriminator; native-discard passed, not a separate diagnosis of its older stall |
| [Initial700ms regression red](readiness-red.log), [metadata](readiness-red-metadata.json) | **1 failed** against original helper; missing Running indicator after disconnect |
| [Initial700ms green](readiness-green.log) | **1 passed** with barrier. Later combined failure below invalidates any claim that this calibration was reliably admitted |
| [First typecheck](typecheck.log) | Failed on explicit undefined optional close arguments in the new proxy. Corrected by forwarding closure without optional code/reason fields; no behavioral production change |
| [First64-case gate](table-gate.log), [failure metadata](table-gate-failure-metadata.json) | **63 passed/1 failed**. All58 table and5 existing diagnostic cases passed; only the new700ms test failed. A pending baseline plus a reconnect batch can itself exhaust2s at700ms, confounding cumulative-backlog isolation; no production/assertion timeout was raised |
| [Recalibrated400ms red](readiness-400-red.log), [metadata](readiness-400-red-metadata.json) | Restored the **original helper** and changed only test-injected receipt latency: **1 failed** at Running. This preserves behavioral red rather than merely tuning a passing fixture |
| [400ms green](readiness-400-green.log) | Restored readiness barrier: **3 passed** |
| [Final combined gate](table-final.log) | `test 'tests/browser/table-.*.spec.ts' 'tests/browser/bootstrap-.*.spec.ts' --workers=1 --max-failures=2`: **64 passed** (58 table,5 diagnostics,1 new readiness regression) in11.5min. Includes real/projected2–8 bootstrap, hand/input/motion/resource/fallback and native-discard checks. Real-versus-projected boundaries remain unchanged |
| [Four shell safety cases](shell-safety.log) | **4 passed**: shell/panels, pointer/D002, hand scrolling/keyboard/fallback and opaque surface checks. Not the entire shell/real-DB acceptance matrix |
| [Final `npm run check`](check.log), without DB environment | Passed format/lint/types,572 Node tests/9 explicit DB skips and both builds. The965.61KB chunk warning remains. No dedicated destructive `test:postgres` run |

Vite reset/ended-socket output and deliberate WebGL-failure output are retained without causal attribution. The native-discard case passed the current clean gate, but its prior version44 stall has no independently established root cause; keep that qualification rather than asserting this helper change fixes it. All earlier failed runs remain evidence, not current gate passes. The container is stopped, not removed; no task app/dev/test runner or temporary scratch brief remains. The unrelated `AGENTS.md` language-policy edit is preserved outside this increment.

## Review and boundary

Focused independent implementation review found **no confirmed issues** in the barrier, retained resync/final checks, real-socket regression, timer cleanup or privacy. Review inspected source and supplied red/green evidence read-only, with no child runners; a bounded follow-up documentation/artifact review also found no issues in the final counts, wait measurements or acceptance qualifications. It did not independently rerun checks, reconstruct historical probes or verify the live environment. The final full-gate/check results are centrally executed and verified. This is not whole-shell review, manual usability, native-device/AT/other-engine coverage, production capacity or Stage11 acceptance.

**Next dependency-ready step:** reconcile the remaining R2 acceptance/keyboard-touch usability spot-check against the current clean table gate and retained native-discard history. Do not restart bootstrap tracing or broaden server limits absent a current contradictory failure. R2 human/remaining acceptance and R3/R4 gates are not waived; do not start R3 automatically. Final assets, Variant A integration, Stage11a/12 and full Stage11 exit remain outside this increment.
