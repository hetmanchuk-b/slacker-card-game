# Penky — Stage 12.1c proposal ready

## Assigned work and boundary

After merged [12.1b PR#2](https://github.com/hetmanchuk-b/slacker-card-game/pull/2), the owner requested the recommended next step: prepare a concrete application/network/TLS proposal. Tracking [issue #3](https://github.com/hetmanchuk-b/slacker-card-game/issues/3); branch docs/stage-12-1c-network-proposal from fetched main a019fe1. Commit/publish as vovstov; no main push or independent merge.

[The proposal](docs/stages/stage-12-network-proposal.md) owns exact implementation scope, alternatives, tests and decision requested. Recommend12.1c local application packaging/reachability first, later12.1d restricted connector trust separately. Two networks: retain internal storage/no DB ports, add an ordinary dedicated edge bridge with outbound access explicitly allowed. Explicit container0.0.0.0 listener with host127-only publishing; default host launcher remains loopback/no trust. No production source/Compose/dependency change, actual app/DB, cloudflared, public exposure or valuable data was used in this proposal.

## Evidence and limits

- Disposable inert HTTPS probe passed on ordinary bridge: container127 unreachable through host publishing; container0.0.0.0 reachable with verified TLS; wrong CA/name rejected; host gateway peer differs from adjacent container; host can spoof CF-Connecting-IP. Internal-only attempt had configured but ineffective host mappings and failed its assertion; initial scratch syntax failure created no resources. [Evidence/logs](docs/evidence/stage-12-network-proposal/README.md) preserve qualifications. All owned fixture containers/networks removed.
- Independent read-only source/topology and final-document reviews found no blocking issues; an outdated Stage12 stop paragraph was corrected. Seven changed Markdown files have no control characters;140 local file targets exist; driver syntax, targeted formatting and whitespace checks passed. No app implementation or integration gate is claimed.
- Earlier12.1b local check595/19 skips and full storage rehearsal remain valid scoped evidence. Its PR-event CI47598782131 failed rollback-notice count1 versus2 at transport.postgres.test.ts2055 (829 passes,2 failures including parent,2 skips); postgres26 cancelled. Same-head push CI47598777821 passed DB stages and was running browser gates when inspected. Do not claim clean CI or a diagnosed flaky/production defect; reconcile this signal before12.1c implementation exit.

## Exact next action

Proposal documentation checks and independent review are complete. Publish on docs/stage-12-1c-network-proposal and open its PR; live Git/PR own publication status. **After publication, request owner approval for only the concrete12.1c scope and narrowly bounded CI-prerequisite investigation.** The listener contract/security boundary changes need explicit approval under AGENTS and Stage12. Do not implement the proposal, trust client-IP headers, provision deployment storage or start a tunnel while that approval is pending. Public deployment, operator TLS/CA/backup/retention and later trust/rollout decisions remain gated. Preserve accepted Stage11,12.1a and the existing12.1b implementation.
