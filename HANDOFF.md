# Penky — owner-approved two-player playtest running

## Current goal and operation

The owner requested a game for two people on this Windows PC and explicitly accepted a temporary Quick Tunnel URL without a domain. Tracking [issue #5](https://github.com/hetmanchuk-b/slacker-card-game/issues/5); branch feat/two-player-playtest from main a019fe1; publish as vovstov. No independent main push/merge.

**The named session is running and the owner has its link.** Exact URL/configuration stay in the owner chat and ignored .local/current-playtest.json / deploy/local/two-player-*. [Deployment evidence](docs/evidence/two-player-playtest/README.md) owns composition, candidate/image IDs, checks and qualifications. Do not stop, recreate or update the live app/tunnel while the owner may be playing without coordination.

Unchanged built production code uses loopback HTTPS, exact temporary Origin, real TLS/auth/cookies and all original limits. App and pinned connector share a network namespace; no forwarded headers are trusted and both players share IP budgets. Connector can reach storage networking but receives only the public CA file, no DB/admin/key secrets. Fresh private persistent PostgreSQL has no published ports. Explicit init/migrate/verify, baseline backup and private HTTPS/restart checks passed. No host-port/firewall/router/static-IP changes or generic container binding/trust feature.

## Verification and correction

- Actual public certificate-verified HTTPS/root/readiness/source denial passed. Two isolated Edge sessions registered through ordinary public APIs, used built UI to create/join/accept/start and draw once with matching game/deck35; both WSS, separate authenticated polling handshake, wrong-Origin403 and zero page errors passed. Not a full human match or polling-gameplay certification.
- Earlier rollback CI signal was independently reconciled as a missing test delivery barrier: ACK is not publication delivery, and branch/recovery invalidates pending notices by contract. Only test synchronization changed (observe notice1/2 before invalidation); final exact2 no-replay assertion retained. Three fresh bounded disposable-PG runs each passed four affected leaves+parent (5/5). All owned test containers removed; deployment DB was not tested destructively.
- Focused format/lint and full server/client types passed; app image built and inspected non-root/no source/dev/tests/secrets. Full repository/DB/browser campaigns were not repeated for unchanged production code. Failed full-test selection timeout, empty selection, private-method expectation, ACL and tunnel DNS/inspection diagnostics remain explicitly qualified in evidence/private logs.
- Independent test/operational reviews confirmed the source reasoning and namespace/CA-only boundaries; final test/evidence review precedes publication. Live Git/PR own exact publication/CI state.

## Exact next action / stop

Leave the verified session running for the owner to play. The narrow test fix and record are tracked on feat/two-player-playtest; use its PR/live Git for publication and normal review/CI before merge. Do not automatically implement the earlier app networking/trust proposal, reopen accepted stages or claim release acceptance. The PC must remain awake with Docker Desktop running. To stop only this session, local .local/stop-playtest.ps1 verifies ownership and gracefully stops app/tunnel while retaining PostgreSQL/data. No auto-restart service or backup schedule was installed. A recreated connector needs a new exact URL/app origin; never reuse a stale origin or delete storage. Further operator changes need coordination with active players.
