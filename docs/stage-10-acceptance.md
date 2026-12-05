# Stage 10.9 acceptance — completed

Stage10 and shared-capture migration increment5 are complete within the approved functional/operational acceptance envelope. Stage11 and revision1.4/minigame work are **not started**. This is not a claim of unrestricted production capacity, manual usability or physical-memory certification.

**Subsequent bounded adjustment:** Stage11's [approved voting-burst correction](evidence/stage-11-shell-wip/delivery-budget/correction/README.md) changes only the default per-packet queued age from2000 to5000ms. Receipt timeout/caps and all ordering, authorization, privacy, cancellation, accounting and recovery guarantees remain unchanged. The Stage10.9 results and original2-second budget below remain historical evidence, not a claim of fresh acceptance for today's shell.

## Adopted coupled defaults

The operator approved these four limits together; all other production behavior is unchanged:

| Limit | Adopted value | Source |
| --- | --- | --- |
| Source/publication, including fixed pending allowance | 8MiB | `src/runtime/capture-construction.ts` |
| Per-game / process shared store | 32 / 256MiB | same shared constants |
| Per-peer logical capture debt | 32MiB | `src/server/transport.ts` |

Counts remain8 capture-active games,64 publications/game,2,048 handles and64 peer jobs. Outbound remains32 packets/256KiB,64KiB prepared frames,2-second receipts and separate2-second per-packet queued age. Ingress remains four outstanding operations/socket,20 events/second/socket and120/minute/credential. Four maximum allowances do not guarantee four admitted publications: reservations overlap retained roots and finalization.

These are logical resource bounds, not V8/native/RSS ceilings. Complete replay/repetition data, viewer-specific privacy, authentication, ordered delivery or explicit reset, registration barriers, atomic persistence and cancellation-until-settlement remain intact. No compression, deltas, persistent-map redesign, dependency or gameplay changes were needed.

## Executed acceptance

| Requirement | Executed evidence |
| --- | --- |
| Genuine mixed2/4/8 completion | `src/server/external-match.postgres.test.ts`: authenticated wire-observation drivers command connected humans only; the installed host runner alone commands the disconnected bot. Actual dealing/play, fixed N across every received round state, legal bot observations, private projections, handback and atomic successor all checked. Human-only2/4/8 matches remain in the gate. |
| Five deterministic mixed8 seeds / long-match growth | Actual host-injected xorshift32 seeds below, not synthetic finishing. Full repetition/replay inputs retained; no observed stream gaps. This phase used reversible metadata-only instrumentation before the test-helper refactor, not a different quota package. |
| Repeated workload | Ten complete mixed8 matches and successors reuse **one live host and transport**. No restart/forced GC between matches. The opt-in case ran again in both final database gates. |
| Concurrent workload | Two complete mixed8 matches run via concurrent drivers in one Node process with shared DB pool, capture ledger, constructor and preparation scheduler; separate hosts/transports/clocks. Both finish atv241. Not eight simultaneous long matches. |
| Offered burst / slow-peer isolation | Real8-seat TLS case offers12 intents across six independent singleflight senders; no cross-client ACK/head barriers. All12 accepted actions must reach every one of seven healthy peers in order, despite150ms delayed authorization and one withheld receipt. Slow peer resets; healthy peers stay connected and charges drain. This is a short dealing workload, not unlimited open-loop service capacity. |
| Ingress overload | Original12-attempt/20ms single-socket burst retained as deterministic denial regression. Auth-held first operation proves four outstanding allowed/fifth denied, healthy progress/reconnect and no submitted gameplay in history **after transport drain**; only expected presence-clock transitions commit. |
| Eight-slot saturation / ninth denial / recovery | Real PostgreSQL host cases retain eight games' capture handles, deny ninth delivery without breaking authoritative routing, then release/recover slots. Includes idle owners versus active handles. These are admission/lifetime tests, not an eight-long-game fleet soak. |
| Lifecycle / adverse delivery / privacy | Full host/transport/runtime suites cover no-human pause, multiple absences/nested timers, replacement during dealing/play/procedures, handback, rollback-to-null/abandoned knowledge, fresh-process recovery, successor denial/retirement, expiry/revocation, delayed auth/receipts, queue-age resets, active cancellation and opaque/private payloads. Trusted finishing in lifecycle fixtures is not counted as mixed-match evidence. |
| Browser | Final complete Chromium91/91, no retries: UI-only2/4/8 matches plus real runner dealing/handback, procedures, rollback, successor and privacy. Existing desktop/narrow/emulated-touch boundary only; no manual/native-device/Firefox/Safari certification. |

### Seeded mixed8 results

| Seed | Finished version | Maximum repetition positions |
| --- | --- | --- |
| 1 | 403 | 361 |
| 7 | 472 | 332 |
| 42 | 493 | 451 |
| 314159 | 521 | 479 |
| 3737844653 | 508 | 463 |

Useful unique captured actions delivered were about4.96–5.98/s per match; every connected human received the ordered stream. Maximum peer logical debt18,211,464B and shared-store charge19,850,148B stayed within the coupled defaults. Maximum packet waiting observed across these profiles437.63ms. Functional drivers synchronize on received heads, so these figures are not an independently offered-rate capacity guarantee. One separately labeled post-drain GC per seeded diagnostic was outside its performance window and never a pass criterion.

### Final database-gate resource samples

The final `npm run check` capacity cases sampled process/store metrics every10ms, without forced GC:

| Metric | Ten same-live-server matches | Two concurrent8 matches |
| --- | --- | --- |
| Elapsed | 291.72s | 46.70s |
| CPU user / system | 159.83 / 29.78s | 34.20 / 6.42s |
| Sampled store high-water | 11,333,354B | 14,292,434B |
| Sampled RSS peak | 559,837,184B | 530,415,616B |
| Post-drain heap / external / RSS | 279,995,848 / 47,091,485 / 527,917,056B | 178,627,008 / 62,229,021 / 429,314,048B |
| Event-loop p99 / maximum | 48.92 / 75.50ms | 60.72 / 127.93ms |
| Post-drain ledger | zero bytes/roots/publications/handles/games | zero bytes/roots/publications/handles/games |

Memory fluctuated with allocation/GC; no accounting leak was demonstrated, but zero ledger counts do not prove physical reclamation or a hard memory ceiling. Samples are not allocation profiling. Individual wide-object enumeration/freezing and bounded synchronous admission/equality still have residual event-loop costs. Full repetition history grows with unique settled positions;8MiB does not promise1,000-position matches. Larger fleet/long-game soak and deployment headroom remain prelaunch operational work, not silently inferred from this acceptance.

## Failures diagnosed, not hidden

- The original burst's success expectation was invalid. A test-only runtime-debugger reproduction confirmed `peer.queued === 4` at the ingress stop, with only144,988B/two capture jobs. The browser itself permits one pending draw. Corrected independent-sender success and explicit overload-denial tests preserve both acceptance obligations; no safeguard was increased.
- Four-seat browser acceptance unconditionally asked returned Seat3 to approve withdrawal after its real bot had already approved. Reproduced individually; the helper now requires explicit own confirmed-yes/recorded-response/no-button assertions before omitting only that redundant click. Other seats still approve natively; withdrawal/chat/final-result assertions remain.
- The earlier successor `newPage` crash and withdrawal worker exit3221225794 passed individually unchanged and did not recur in either later full run. These were process/test-environment failures, not established application regressions; underlying OS cause remains unproven. No retry policy or environment workaround was added.
- A later90/91 run exposed a successor-test timing defect: rollback RPC completion was not browser capture delivery. The test now waits for the actual rollback notice and receipt-matching restored version/results disappearance before releasing its already-captured stale start. Baseline handling can clear transient rejection feedback, so an ACK-only barrier was insufficient. Stale-head rejection, retained consent and open rollback remain mandatory. Focused corrected case passed twice.
- Reviewer findings about ingress-drain assertions and skipped intermediate fixed-N states were corrected and reapproved. Independent read-only reviewers found no remaining issues in the corrected test seams. Final publication review inspected the consolidated diff and final gate logs and approved publication; reviewers did not execute tests.

No failed, timed-out or empty invocation was counted as a passing gate. Earlier84pass/3fail/4unrun and90/91 Chromium runs are superseded by the final complete91/91 run, not exclusions or weakened assertions. Original logs/error contexts were preserved locally; tracing/screenshots were disabled in the existing suite, so no missing trace was claimed as inspected.

## Final gates and reproduction

Environment: Windows, Node26.13.1, npm, Chromium/Playwright, newly created disposable compose PostgreSQL18 `penky_test` on loopback55432. Never use a valuable database: these suites inject failures, corrupt frames and terminate writers. Do not overlap independent mutating runners.

```sh
npm run db:test:up
# No DB configured: full normal format/lint/types/tests/build gate.
npm run check
export PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55432/penky_test'
PENKY_ACCEPTANCE_CAPACITY=1 npm run check
PENKY_ACCEPTANCE_CAPACITY=1 npm run test:postgres
npm run test:browser
npm run db:test:down
```

- Normal `npm run check`: **556pass / nine explicit DBskips**, plus format/lint/types/build.
- PostgreSQL-enabled `npm run check`, extended capacity flag enabled: **779pass / no skips**, plus format/lint/types/build.
- Dedicated PostgreSQL suite, same flag: **221pass / no skips**.
- Full Chromium: **91pass / no skips / no retries** in15.5minutes.

The extended cases are deliberately opt-in because they take several minutes; without the flag, their two explicit skips are not new acceptance evidence. Final gates included all inherited drafts. Seed metadata, profiles and diagnostic logs are summarized here because local `/tmp/penky-*` artifacts may expire; the reversible seed script targeted the pre-refactor test layout and must not be blindly rerun against changed anchors.
