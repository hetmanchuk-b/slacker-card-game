# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **The R4 eight-seat claim-disconnect diagnosis is delivered, not a fix. Approval is pending for one bounded delivery-path design/proposal increment. Do not change production delivery behavior yet.** This handoff refresh authorizes documentation only, not continuation.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11 R4/R7 requirements](docs/stages/stage-11.md#acceptance-work-and-mandatory-gates), [shared completion gates](docs/stages/completion-gates.md), [D014 open decision](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [claim diagnosis/evidence](docs/evidence/stage-11-shell-wip/claim-disconnect/README.md). Use [INDEX](docs/INDEX.md) for additional affected contracts only.

## Git state and delivered progress

At refresh start, `main` and `origin/main` matched **`e0400db`**, with a clean working tree and no uncommitted work to preserve. That pushed commit contains the diagnosis, evidence and bounded browser failure recorder. This refresh changes only `HANDOFF.md`; roadmap/stage status is already current.

The existing legitimate eight-seat simultaneous-vote/FIFO flow reproduced disconnects in ordered2/4/8 real HTTPS/PostgreSQL runs. Temporary probes established **2000ms queued-publication age expiry** as the terminating path. Receipts can take hundreds of milliseconds; preparation also waits for current-entry lookup and the serialized host/runtime path. No concrete permit leak, missing cancellation or broken accounting was established. Guard behavior matches the approved contract; exclusive wire-slot/scheduler/SQL/host/runtime contributions remain incompletely isolated.

Only `tests/browser/claims.spec.ts` changed: it reuses the bounded metadata-only recorder, collects failure evidence before closing contexts and rethrows the original failure. Assertions, simultaneous voter flow, deadlines and limits are unchanged. All temporary server probes were removed; no production fix is delivered.

## Verification and blockers

- Four ordered2/4/8 diagnostic/probe-free runs each passed2/failed1; final test-only tree passed3/3. **The later pass is intermittent, not a fix or R4 clearance.** The final failure-file branch did not execute in that3/3 run; no retained full metadata JSON artifact is claimed.
- Last repository gate: **591 Node passes/18 DB skips**, formatting/lint/types and both builds passed. Targeted browsers exercised real HTTPS/PostgreSQL; Node skips are not DB verification. Existing>500KB bundle warning remains.
- Independent causal and diagnostic/documentation reviews found no issues within their bounded scopes; reviewers ran no tests. Earlier failed-run qualifications remain in the evidence report. No application/DB checks were repeated for this handoff refresh.
- The claim blocker, MVP-03b49/50 qualification and final R4/R7 critical gates/human whole-shell acceptance remain open. Full claims/broad browser/transport/standalone destructive PostgreSQL/stage-exit gates were not repeated while blocked.

## Exact next step and remaining scope

**Ask for approval of one bounded delivery-path design/proposal step**, preserving2000ms queued-age/receipt guards, resource caps/accounting, exact ordered action/state delivery, fresh emission-time authorization, atomic durability and runtime/writer/branch/reset fences. If approved, use correlated per-peer/publication timing only where needed to select an exact seam change; obtain separate approval before implementing any architectural/public-contract change. Do not raise limits, skip snapshots/actions, cache authorization, bypass serialization or use bare successful reruns as a fix.

MVP-02c authentication, faces/reported flicker and MVP-03b/04/05/06 retain bounded human acceptance. Do not reopen accepted presentation or completed investigations without concrete regression evidence. No Stage11 completion, Stage11a/release, Chat restoration, account recovery, LAN/device or expanded certification work is authorized.

## Last verified environment

Task-owned PostgreSQL18 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, volume `penky-r4-claims-test-data`, is last recorded stopped (`Exited(0)`), volume retained. Final task process check was empty and SQL showed zero other client connections. Not rechecked for this refresh. No old database/account/match/container was reset, deleted or started. Reconfirm [DB safety](docs/postgres.md) before serialized mutating runners; archive v2 remains sole supported format.
