# Penky — Stage 12.1b completion

## Scope and current state

Assigned tracking issue: [#1](https://github.com/hetmanchuk-b/slacker-card-game/issues/1). The owner assigned completion of published unfinished checkpoint `79ca739`. Started clean at `0e634b3`, fetched `origin/main` (no divergence), created `feat/stage-12-1b-completion`. The previous handoff's `main`/`07fb853`/uncommitted status was stale. Existing Compose, operator implementation, migrations and dependency lock are preserved; completion changes documentation/evidence only.

**Technical scope is complete:** private PostgreSQL persistent storage, explicit init/migrate/verify, quiescent private backup and trusted-archive restore to a separate empty target. [Windows operator runbook](docs/deployment.md#windows-private-storage-and-operator-runbook--121b) covers private secret generation/ACLs, exact project identity, persistence-safe lifecycle, retention/ownership prerequisites, backup trust/privacy and isolated restore/verification limits. [Evidence](docs/evidence/stage-12-private-storage/README.md) owns results, raw logs, reviews and historical qualifications.

## Verification and review

- Fresh `npm run check`:595 passes/19 explicit DB skips/0 failures, formatting/lint/types and both builds passed. Existing large browser-bundle warning remains.
- Fresh full `npm run test:storage`: passed on newly owned local disposable source/restore projects; volume persistence, private topology, backup/refusals, unchanged source/fingerprints, Unicode login, exact replay, reconnect and duplicate receipt. Owned containers/volumes/private successful-run files removed; images/build cache retained. No mutating runner remains.
- Fresh production audit:0 vulnerabilities. Full audit:1 critical +1 low in dev-only transitive tooling (`cross-spawn`, `minimatch`); recorded without an unrelated lockfile update. Reused unchanged12.1a PostgreSQL234/browser18 evidence is historical, not freshly rerun.
- Independent read-only implementation/final-test review found no defects. Documentation review found ASCII restore-env encoding would corrupt Unicode paths; fixed to UTF-8 without BOM. Final syntax/Unicode/link/format checks and follow-up are recorded in evidence.
- Earlier machine's raw storage logs are unavailable here. Their reported results and failed-run/cleanup qualifications are retained separately from the fresh rehearsal; no evidence was fabricated or old private leftovers removed.

## Publication and exact next action

Completion commit 3e5db0 was pushed to origin/feat/stage-12-1b-completion; [PR #2](https://github.com/hetmanchuk-b/slacker-card-game/pull/2) targets main and closes tracking issue #1 when merged. This follow-up records publication; live Git/PR own exact head and CI state. Local checks and independent follow-up are complete. CI/reviewer approval remains required before merge; no merge or direct main push was performed. **Exact next action: review the PR and its CI, then stop at12.1b; do not begin the next increment.**

No application networking, binding change, proxy, tunnel integration, public deployment, actual deployment database or paid resource is included. Accepted12.1a and Stage11 remain closed. **Recommended next increment is a separately approved proposal** for application reachability compatible with the loopback TLS launcher and private storage, plus concrete verified restricted-ingress/TLS/client-IP policy. Ordinary bridge publishing cannot reach a container's loopback-only listener. Do not implement that next increment automatically; operator TLS/CA/storage/backup ownership/retention and deployment/release approvals remain open.
