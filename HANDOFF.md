# Penky — fresh-session handoff

## Objective and stopping boundary

Stage11 remains active. **The user-approved localized queued-age correction is verified and independently reviewed within its focused technical scope; this checkpoint accompanies its publication. Stop; no automatic next increment, architecture change or performance optimization.** Final R4/R7 reconciliation, critical whole-shell gates and human acceptance require separate continuation.

Start with [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [R4/R7 gates](docs/stages/stage-11.md#acceptance-work-and-mandatory-gates), [correction/evidence](docs/evidence/stage-11-shell-wip/delivery-budget/correction/README.md) and [INDEX](docs/INDEX.md). The [earlier proposal](docs/evidence/stage-11-shell-wip/delivery-budget/README.md) retains the2000/5000 A/B diagnostics and failed-control qualifications; do not repeat historical investigations.

## Delivered correction

The only production-code change is `src/server/transport.ts`: default `queuedAgeMs`2000→5000ms. Receipt timeout remains2000ms; all memory/count caps, exact ordered delivery, fresh authorization/privacy, cancellation/accounting, serialization, atomic durability/recovery and writer/branch/reset fences are unchanged. No probes, environment toggle, dependency or architecture change is retained.

The original browser voting scenario/fixtures/helpers are byte-for-byte unchanged. The existing final-packet deadline regression now retains explicit2000ms coverage and adds actual-default5000ms coverage; new default test failed red before the production change. The existing offered burst additionally checks unchanged receipt timeout, normal live drain and stable quiet retention before healthy sockets/server close. The strict quiet assertion initially sampled before the expected slow-peer detach publication; a final-delivered-presence barrier corrected the test, not production behavior. Failed/partial selector attempts are qualified in the evidence.

## Actual verification and limitations

- **Probe-free real Chromium/HTTPS/PostgreSQL ordered2/4/8 voting3/3**, no retries, every original simultaneous/FIFO/own-only/receipt/final-head/deduplication assertion retained.
- **Final17 focused real transport leaves passed** (Node18 including parent): age/rearm/default expiry, default withheld/forged receipts, healthy isolation, live drain and cancellation settlement, overflow, concurrent matches, fresh privacy/late auth, rollback/resync/revocation/expiry/handoff and failed durable command recovery/retry.
- Offered12-intent burst: healthy final delivery581ms; slow receipt reset2003ms after emission. By2088ms, before shutdown, only46500B /1 root /1 publication /1 handle remained (normal idle host owner), unchanged after250ms quiet. Zero bytes after healthy disconnect. No persistent backlog observed in this bounded workload; not fleet capacity or a physical-memory ceiling.
- **`npm run check`:591 passes/18 DB skips**, formatting/lint/types and both builds passed. Existing>500KB bundle warning remains. DB skips are not DB verification; the focused suites above used actual PostgreSQL.
- Independent read-only final code/evidence review found no issues and approved only this correction; reviewer ran no tests. This checkpoint and evidence are committed/pushed with the correction. No full browser/transport/destructive standalone PostgreSQL, long-match/fleet or final R4/R7 stage-exit campaign repeated. The old49/50 broad gate is not retroactively passed.

Longer stalled-work retention is the accepted tuning tradeoff, not a5-second latency target. If a later authorized verification finds persistent backlog or concrete MVP failure, diagnose that evidence; do not silently increase limits or start broad optimization.

## Exact next action and retained scope

Wait for the user's next bounded continuation approval; this correction is delivered and the working tree should be clean after publication. Final R4/R7 whole-shell reconciliation and critical gates remain open; do not claim Stage11 completion. MVP-02c/03b/04/05/06 and face/flicker human acceptances remain bounded; do not reopen absent regression evidence. No Stage11a/release, Chat restoration, account-recovery expansion, LAN/device or broad certification work is authorized.

## Environment

Task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, volume `penky-r4-claims-test-data`: identity and zero other clients confirmed before serial mutating runners. The initial timed-out selector process tree was settled and SQL showed zero other clients before another runner. Final SQL again showed zero other clients; container stopped, volume retained. No unrelated DB/container/account/match started/deleted/reset. Reconfirm [DB safety](docs/postgres.md) before any later mutating runner.
