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
