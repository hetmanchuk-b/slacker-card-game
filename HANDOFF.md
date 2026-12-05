# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **The bounded R4 eight-seat claim diagnosis is delivered, not a fix. Stop for approval of a delivery-path design/proposal increment before changing production behavior.** The latest continuation authorized investigation after MVP-06 acceptance, not a transport redesign or relaxed guards. Human acceptance of MVP-02c authentication, faces/reported flicker and MVP-03b/04/05/06 remains bounded; whole-shell/R4/R7 acceptance is open.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11 R4/R7 gates](docs/stages/stage-11.md#acceptance-work-and-mandatory-gates), [shared completion gates](docs/stages/completion-gates.md), [D014 open decision](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [current diagnosis/evidence](docs/evidence/stage-11-shell-wip/claim-disconnect/README.md). Use [INDEX](docs/INDEX.md) for additional affected contracts only.

## Established findings and delivered scope

The legitimate eight-seat simultaneous-vote/FIFO flow reproducibly disconnected participants in ordered2/4/8 real HTTPS/PostgreSQL runs. Temporary probes established **2000ms queued-publication age expiry** as the terminating path; not a primary receipt exception/auth denial/byte overflow. Receipts can take hundreds of milliseconds; preparation also waits for current-entry lookup and the serialized host/runtime path. Independent inspection found no concrete permit leak, missed deadline cancellation or broken accounting. The guard's behavior matches the current contract. Exclusive wire-slot/scheduler/SQL/host/runtime contributions are not fully isolated; do not invent a root cause or call the guard broken.

**Only `tests/browser/claims.spec.ts` changes:** reuse the bounded metadata-only bootstrap recorder; on failure log status/pause summaries, write/attach a diagnostic file, preserve the original failure and close contexts. No assertions, simultaneous voter flow, test deadlines or production limits changed. All temporary probes were removed; application/server source is unchanged. The evidence report owns safe probe logs, measurements, diagnostic-attachment limitations and exact checks.

## Verification and unresolved gates

- Targeted isolated8 passed1/1. Four ordered2/4/8 diagnostic/probe-free runs each passed2/failed1; the final test-only tree passed3/3. **That last pass is intermittent, not a fix or R4 acceptance.** The final failure-file branch did not execute in that3/3 run; do not claim a retained full metadata JSON artifact.
- Final `npm run check`:591 Node passes/18 DB skips, format/lint/types and both builds passed. Existing>500KB bundle warning remains. Real HTTPS/PostgreSQL was exercised by targeted browser cases; Node DB skips are not DB verification.
- Causal review found no established local lifecycle/accounting bug. Final diagnostic/documentation review found no issues for this checkpoint only; reviewers ran no tests. All122 local file-link targets and `git diff --check` passed.
- MVP-03b49/50 remains incomplete; earlier MVP-06/native-discard failures and inferred paint-fence diagnosis keep their qualifications. Full claims/penalty-related broad/transport/standalone destructive PostgreSQL/final R4/R7 gates were not repeated while this blocker remains open.

## Exact next action

Request approval for **one bounded delivery-path design/proposal increment**, preserving2000ms queued-age and receipt guards, resource caps/accounting, exact ordered action/state delivery, fresh emission-time authorization, atomic durability and runtime/writer/branch/reset fences. Correlated per-peer/publication stage timing may distinguish wire-slot/scheduler admission from current-entry lookup/host/runtime waiting before proposing an exact seam change. Any necessary architectural/public-contract change needs explicit approval before implementation. No limit increases, skipped snapshots/actions, authorization cache, bare passing reruns or broad speculative optimization as a fix.

Do not reopen accepted presentation work. No Stage11 completion, Stage11a/release, Chat restoration, account recovery, LAN/device or expanded certification work is authorized.

## Environment

Started at `698bbc4`, clean `main` tracking `origin/main`. New task-owned PostgreSQL18 `penky-r4-claims-test` / `penky_r4_claims_test` used loopback55440 and volume `penky-r4-claims-test-data`; SQL identity confirmed before serialized mutating runners. Final task Node/Playwright process check was empty and SQL reported zero other client connections. Container stopped (`Exited(0)`), volume retained. No old database/account/match/container reset, deletion or startup. Reconfirm [DB safety](docs/postgres.md) before new mutating runners; archive v2 remains sole supported format.
