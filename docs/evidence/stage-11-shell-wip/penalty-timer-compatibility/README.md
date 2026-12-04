# MVP-03a — penalty timer compatibility prerequisite

**Historical assessment — superseded:** the operator subsequently confirmed there is no released/production match data and explicitly waived compatibility with obsolete10-second development histories. [MVP-03a implementation](../penalty-60s/README.md) uses one current archive version, not the dual-format proposal below. This file retains the original assessment/evidence, not an active blocker or implementation instruction.

**Original status:** compatibility assessment only; implementation blocked pending approval of event/archive evolution. The current continuation authorizes this prerequisite, not an unapproved persistence contract change. No application code, rules, SQL, saved records or timers were changed. [Stage11](../../../stages/stage-11.md#mvp-03--penalty-timer-then-centered-response) owns requirements; the [roadmap](../../../../IMPLEMENTATION_PLAN.md#ordered-remaining-increments) owns order.

## Confirmed boundary

- `src/game/contracts.ts` defines `penalty-started` with only `procedureId`; `automaticPenaltyEvent` in `src/game/penalties.ts` emits that shape. The accepted event does not capture the decision window.
- `applyPenaltyEvent` constructs a timer with `remainingMs: 10000`. Full replay therefore derives the historical duration from current code, not an event input. Replacing that value with60000 would reinterpret old actions; an old expiry accepted at10seconds could fail replay's due check.
- `MemoryHistory.restore` replays version1 archives. `restoreSnapshot` restores materialized prefix states and then replays the tail. Both paths must remain equivalent, including nested suspension and rollback points; a snapshot is not a compatibility workaround.
- `src/persistence/postgres.ts` stores the archive, active snapshot, optional cache and runtime checkpoint atomically in a version1 JSONB frame. Recovery supports snapshot-assisted and independent full replay and compares the restored history with the stored snapshot/head. Historical timers cannot be reset or stretched on deployment.
- `src/persistence/history-cache.ts` validates archive/cache versions, prefix/data digests and materialized states. [PostgreSQL recovery](../../../postgres.md#recovery-and-current-limits) requires schema version evolution for incompatible archive/state/cache contracts.

## Proposed bounded decision — not approved or implemented

Approve an additive recorded-duration extension for new `penalty-started` events, with absent duration retaining the exact legacy10000ms semantics and new decisions explicitly recording60000ms. Validate supported event data; do not use fresh configuration during replay.

Emit a new history-archive version for writes containing the extended contract, while retaining legacy archive/cache/frame readers. An old binary must reject the new archive version rather than silently ignore duration and reinterpret it. Keep frame/cache/state/checkpoint shapes and SQL unchanged where their contracts remain compatible; verify that assumption during implementation and stop for further approval if another format change proves necessary. New archives may contain unchanged legacy events alongside new ones; do not rewrite previously committed history or stored cache digests.

Existing active/suspended legacy penalties keep their recorded10-second window/remainder. Only newly started penalties get60seconds. Rollback/recovery retain the selected historical timer; no blanket conversion. Claim/withdrawal/replacement/reveal timers, transfer/reservation/refusal rules, authenticated projections and immediate all-answer completion stay unchanged. No global timer configuration abstraction or UI-overlay work.

Approval is required **before** event/history evolution. This is the recommended compatibility direction, not a claim that the full design or60-second behavior is verified.

## Verification performed

On unchanged application tree at `e2675be`, Node26.13.1/npm12.2.2:

```sh
node --test src/game/penalties.test.ts src/persistence/archive.test.ts src/runtime/rollback.test.ts src/runtime/runtime.test.ts
```

**39 passed,0 failed,0 skipped.** These establish the current legacy baseline only, not backward compatibility of a future extension. No destructive DB commands or browser runs were used. `npm run check`, real PostgreSQL/transport and browser gates were not run for this assessment; no implementation acceptance is claimed.

## Independent review

A focused read-only reviewer checked the findings/proposal against engine events, replay, snapshot validation, PostgreSQL recovery and the Stage11 approval gate. No issues were found; documentation-only publication was accepted. The reviewer ran no tests. This is not approval of event/history evolution or a substitute for implementation review.

## Implementation acceptance after approval

Start with failing observable tests for new60-second start/expiry boundaries and captured event data, preserving fixed legacy10-second fixtures. Cover mixed old/new archives, snapshot-prefix/tail versus full replay, malformed/unsupported versions and data, old active/suspended penalties, nested remainder, disconnect/restart, rollback/branch invalidation, early all-answer completion and atomic private transfers. Exercise actual PostgreSQL frame recovery and snapshot/replay agreement on a confirmed disposable database, then required repository and relevant real HTTPS/transport/browser countdown gates. Run mutating workloads serially. Obtain independent implementation review; this assessment does not waive those gates or authorize MVP-03b.
