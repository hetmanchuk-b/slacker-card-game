# Penky — fresh-session handoff

## Current status and approval boundary

**Stage11 is human-accepted and formally closed for the approved MVP scope at candidate `847fa53`.** The user explicitly approved whole-shell acceptance and requested closure plus a Stage12 deployment/real multiplayer playtest plan. [D014](docs/open-decisions.md#stage11-whole-shell-acceptance-and-stage12-planning) owns that decision.

**Stage12 planning only is authorized. No implementation, provisioning, live migrations, deployment or release approval is granted. Do not deploy without explicit approval.** Preserve the accepted MVP; no additional features, architectural changes, speculative optimization or expanded certification. Reopen completed work only for concrete regression evidence.

## Exact next action

Present/review the [Stage12 plan](docs/stages/stage-12.md), then obtain operator target/operating decisions and explicit approval of one bounded implementation increment. Needed choices: hosting/access/budget, exact HTTPS origin/domain/certificates, Node24+ and PostgreSQL18 persistent storage, data inventory, runtime/migration/backup permissions, secret locations, backup retention/restore owner, rollout/rollback window and human playtest roster. Do not infer choices or access permission from available credentials.

The plan separates:

1. Target/operating decisions and approval of minimal production composition at existing seams.
2. Separately approved startup/asset/configuration/operations preparation, focused verification/review and disposable backup/restore rehearsal.
3. A candidate deployment approval packet; **wait for explicit deployment approval** before any rollout/live migration.
4. Approved deployment smoke/restart/recovery checks, real human match→interruption/rejoin→successor with bounded procedure/violation/withdrawal/bot/rollback follow-ups, then explicit release approval.

`npm run build` is not a production launcher. Existing `src/dev` is loopback Vite/TLS development composition, excluded from the server build. Transport requires real TLS/exact origins and has no insecure/proxy-trust mode. Reuse `PostgresGameHost`, `PostgresGuestAccess`, `PenkyTransport`, existing static assets and SQL; stop for approval if an essential change would affect architecture/public contracts/persistence/dependencies. Do not expose development fixtures or enable player-facing Chat.

## Stage11 acceptance and preserved evidence

[Final R4/R7 packet](docs/evidence/stage-11-shell-wip/r4-r7/README.md) retains the technical campaign, failures, captures, review and subsequent human decision. Reuse it; do not rerun completed gates for this documentation-only closure.

- Repository:591 passes/18 explicit DB skips, format/lint/types and builds passed.
- Standalone real PostgreSQL/HTTPS/Socket.IO:233 passes/2 optional capacity skips.
- Browser:228 unique leaves in a reviewed composite (212 unchanged suites +10 acceptance/play follow-up +6 final drag), **not one clean228-test run**. Initial221/7, affected15/1 and intermediate drag5/1 failures remain retained; final drag6/6 passed.
- No unresolved confirmed production MVP blocker. The5000ms queued-age default,2000ms receipts/caps and all privacy/order/durability/recovery guarantees remain unchanged.

The user's overall approval closes the prior pending whole-shell/R2 keyboard/large-hand setup requests as Stage11 acceptance blockers. It does **not** fabricate separately reported per-row human sessions; the earlier interactive35/36-card setup and environment details were not supplied as new evidence. Physical devices/LAN, native touch/virtual-keyboard/AT/other-engine certification, fleet/capacity work, replacement art, Stage11a/revision1.4 minigame/results remain deferred—not passed. Existing scoped face/flicker/auth/penalty/public-placement/wood/reveal approvals remain intact. Deployed real multiplayer release acceptance is still pending Stage12.

## This increment and verification

Documentation only: acceptance/closure and the remaining Stage12 plan. No code/configuration/dependency/test change, runtime/DB/browser operation, provisioning or deployment. Existing behavioral/integration results above are reused, not fresh executions. Local checks:222 Markdown targets exist (anchors not validated), `git diff --check` and targeted Prettier checks passed; code/tests/configuration/dependencies are unchanged. Focused independent read-only review approved this scope with one wording finding: the technical campaign's earlier Stage12 exclusion needed explicit historical/execution wording. That sentence now distinguishes historical execution limits from newly authorized planning. Reviewer ran no tests. Final agent report/live Git own actual commit/push status. [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [shared gates](docs/stages/completion-gates.md) and [INDEX](docs/INDEX.md) route current status/contracts.

No task app or DB is left running from prior work. The previous task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, retained volume `penky-r4-claims-test-data` was stopped after zero-other-client verification. This increment did not start it. Reconfirm [DB safety](docs/postgres.md) before any future mutating runner; never run destructive tests on intended live/shared storage.
