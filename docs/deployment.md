# Production preparation — local Windows launcher

**Owner:** production startup/configuration and operator instructions. [Stage12](stages/stage-12.md) owns execution/acceptance gates; [D014](open-decisions.md#stage12-windows-quick-tunnel-preparation) owns the current approval.

**First increment only (12.1a):** provider-independent built-client + existing backend on one **loopback HTTPS** listener. No Vite, reverse proxy, plaintext backend, implicit migrations or forwarded-header trust. **No public deployment is approved. Do not run cloudflared yet.**

The accepted target is the operator's Windows PC with Cloudflare Quick Tunnel, no paid host/VPS/domain. This increment supplies the prerequisite launcher; Compose app/PostgreSQL packaging, durable-volume/backup/isolated-restore tooling and the verified tunnel/client-IP trust policy are subsequent increments, not claimed delivered here. No deployment database is created or altered by this increment's tests.

## Current configuration and behavior

| Setting                           | Requirement                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node / PostgreSQL                 | Node24+; PostgreSQL18+ with the existing current migrations applied explicitly                                                                          |
| `DATABASE_URL`                    | Operator-owned **separate deployment database**, not a disposable `*_test` database or a shared/valuable application DB; credentials remain server-side |
| `PENKY_PUBLIC_ORIGIN`             | One exact canonical HTTPS origin, without path/trailing slash/userinfo/wildcard; no inferred Origin/Host/forwarded scheme                               |
| `PENKY_TLS_KEY`, `PENKY_TLS_CERT` | Private operator-owned PEM files matching the local HTTPS hostname; never repository test certificates                                                  |
| `PENKY_PORT`                      | Optional canonical integer1–65535, default8443                                                                                                          |
| Listener                          | Always `127.0.0.1`; `PENKY_HOST` and `PENKY_TRUST_PROXY` are rejected, not silently honored                                                             |

`npm run build` emits `dist/production/cli.js`, existing server libraries/migration tooling and `dist/client/`. Ship the **matching root `migrations/` directory** with emitted server code. `npm start` runs the emitted launcher. It verifies the existing migration checksums/version list and PostgreSQL minimum **read-only**, loads only the built index/assets and then listens. Missing/mismatched migrations/assets/TLS/configuration fail startup; startup never runs DDL. No schema/history/receipt format changes.

- `/` and `/index.html` serve the built frontend; `/assets/…` serves the startup snapshot of allowlisted built formats. GET/HEAD only; no SPA catch-all, filesystem traversal, source maps, dotfiles, symlinks or source/test directories. All responses use no-store/nosniff; no request values are echoed as diagnostics.
- `/healthz`: GET/HEAD, empty200 while the listener admits requests; not proof of DB health.
- `/readyz`: GET/HEAD, empty200 only when the DB and exact migration manifest are available; otherwise empty503. Concurrent probes share one DB check; no private diagnostics are returned.
- `/api`, `/api/…`, `/socket.io` and `/socket.io/…` never enter the public-assets handler. Existing actual TLS, exact Origin, credentials, Secure/HttpOnly/SameSite cookies, rate/resource/delivery limits, private projections and Socket.IO upgrade/polling admission remain intact.
- All forwarded/client-IP/scheme headers remain **untrusted**. This is deliberately not tunnel-ready: tunnel users would currently share cloudflared's direct-peer IP budgets. Never weaken or bypass those limits to compensate.
- Shutdown is idempotent: stop/drain transport admission/auth/socket work, checkpoint/close the host, then close the pool. SIGINT/SIGTERM use that sequence; no forced writer replacement, background auto-migration or restart supervisor is introduced. Browser recovery uses the existing explicit restore/connect/resync and original command receipts.

## Windows / PowerShell — local operation only

Prerequisites: installed Node24+, npm and a separately provisioned local PostgreSQL18 deployment database with persistent storage. That storage/backup setup is **not provisioned by this increment**; do not point these commands at unrelated data. Keep DB inaccessible publicly; never tunnel its port. Until the next storage/backup increment is verified, do not use this launcher for valuable playtest data.

Provide your own local PEM key/certificate with SAN `localhost` (and optionally `127.0.0.1`). Use your chosen local CA/certificate tooling; protect the private key and DB credentials with your Windows account permissions and keep both outside Git. Do not use `src/server/testing` material, `--insecure`, `NODE_TLS_REJECT_UNAUTHORIZED=0` or a globally disabled certificate check. For local browser use, explicitly trust only your own local certificate/CA according to your tooling; automation's isolated test-context certificate exception is not deployment advice.

From the repository root, in a private PowerShell terminal (do not record secrets):

```powershell
# Local preparation; no tunnel. Set these to YOUR separate local database/files.
Remove-Item Env:PENKY_TEST_DATABASE_URL -ErrorAction SilentlyContinue
# Hidden input avoids writing the credential URL into PowerShell history.
$dbUrl = Read-Host 'DATABASE_URL for your separate penky_playtest database' -AsSecureString
try { $env:DATABASE_URL = [Net.NetworkCredential]::new('', $dbUrl).Password }
finally { $dbUrl.Dispose(); Remove-Variable dbUrl }
$env:PENKY_PUBLIC_ORIGIN = 'https://localhost:8443'
$env:PENKY_TLS_KEY = 'C:\private\penky\localhost-key.pem'
$env:PENKY_TLS_CERT = 'C:\private\penky\localhost-cert.pem'
$env:PENKY_PORT = '8443'

npm ci
npm run build
# Explicit operator action, only on the intended local deployment database:
node dist/persistence/cli/migrate.js
if ($LASTEXITCODE -ne 0) { throw 'Migration failed; do not start' }
# Foreground Node process; Ctrl+C requests graceful shutdown.
node dist/production/cli.js
```

`npm start` is the equivalent packaged entrypoint. Do not run source/dev launchers or expose `npm run dev`. In a second terminal, verify with Windows `curl.exe` and your certificate/CA (certificate verification remains enabled):

```powershell
curl.exe --cacert C:\private\penky\localhost-cert.pem https://localhost:8443/healthz
curl.exe --cacert C:\private\penky\localhost-cert.pem https://localhost:8443/readyz
# Expect HTTP200, empty body. Inspect status with -i if needed.
```

If using a separate local CA, `--cacert` points to that CA bundle instead of the leaf. Readiness failure is a reason to investigate configuration/migrations/DB, not to expose the app or run tests against it. Preserve existing migration checksums; never delete/reset data to make readiness green.

**Stop:** Ctrl+C in the launcher terminal; wait for exit before updating/restarting. When finished, clear the terminal's credential environment with `Remove-Item Env:DATABASE_URL`; the launcher necessarily receives it in its private process environment, so restrict the Windows account/process access. Stopping Node is not permission to stop/delete database storage. Do not use forced process termination as the normal stop procedure. Native Windows console-signal behavior still needs operator observation; the automated lifecycle tests invoke the same server close path, not a human Ctrl+C session.

**Restart:** run the same built launcher/configuration after it has fully stopped. Keep the same DB and matching migration files. Players restore/connect using existing identity/seat/match bindings; a network interruption never permits replaying uncertain actions under new request IDs.

**Update:** stop admission/launcher, take and verify the agreed backup, select the reviewed compatible candidate, `npm ci`, `npm run build`, explicitly migrate only if the reviewed runbook requires it, then start and check readiness/recovery. Backup/restore tooling and rollback rehearsal remain pending the next increment; **do not perform a valuable-data update before those gates**. Do not downgrade schema/history formats or delete branches/frames; ambiguous commits recover via existing durable receipts, not retries under new IDs.

## Tunnel and Compose work remaining — stop before public exposure

The subsequent bounded increment must establish and test the following before an exposure command is documented/approved:

1. Minimal portable Compose app + PostgreSQL18 on a private network, dedicated persistent volume/database, explicit migration command, protected secrets, backup and actual isolated restore; publish only the application endpoint on host loopback, never PostgreSQL. Do not reuse the test Compose file's disposable tmpfs.
2. A local, non-public Docker Desktop topology check: the container's observed peer may be a bridge/backend address, not host loopback. A gateway address alone is not proof a request came from cloudflared. Define and independently review the exact trusted-ingress policy before changing the current no-proxy-trust contract.
3. Preserve TLS to the Node origin. Cloudflared supports an HTTPS origin with a private CA bundle and expected certificate hostname; retain origin certificate verification. Do not add insecure backend mode or an unnecessary reverse proxy. Verify installed cloudflared version/flags locally before publishing an operator command.
4. Trust a single validated `CF-Connecting-IP` **only after** proving the restricted ingress hop; ignore `X-Forwarded-For`/scheme/Host as authority, reject ambiguous/malformed IP values, and use the result consistently for all connection/HTTP/issuance/auth buckets. Test spoofed/untrusted peers and both Socket.IO transports. Provider-specific configuration stays outside engine/runtime/persistence.
5. Obtain explicit deployment approval after the local candidate/storage/TLS/proxy gates and independent review. The tunnel is public as soon as it starts, even before the URL is shared; do not start one merely to discover a hostname during preparation.

### Temporary names and interruptions

A Quick Tunnel gets a new `trycloudflare.com` hostname each time it is created. After approved exposure, record its assigned exact HTTPS origin, stop/reconfigure/restart the app with that single origin, verify the approved path and only then invite players. Never allow `*.trycloudflare.com`, infer an origin from forwarded headers or retain every old tunnel origin. A later runbook must define the approved temporary-unavailable interval while the new name is learned; no automatic hostname discovery/tunnel launch is implemented now.

Host-only cookies, local storage, lobby bookmarks and in-memory drafts are origin-scoped. On a changed hostname, players need the new URL, their existing name/PIN and the retained lobby reference to restore the **same DB identity/seat/owner**; do not invent cookie migration, new identities, PIN recovery or cross-origin authority. Login rotation invalidates obsolete credentials under existing policy. Record necessary room references before ending a tunnel; credentials/room details must not be posted in public logs.

Cloudflare may interrupt WebSockets when its service restarts; Quick Tunnels have no uptime guarantee, allow200 in-flight requests and do not support SSE. Treat interruption as ordinary uncertainty/disconnect: stop stale/private interactions, explicitly reconnect/resync and retry only the original retained intent where the current UI permits. Keep Node/PostgreSQL running across a transient tunnel interruption; no gameplay timers/receipts/queue-budget changes or capacity claims. Sleeping/rebooting the Windows host is also an interruption, not continuous hosting. A stable future VPS can reuse the same launcher/contracts after its separately approved binding/ingress/storage configuration.

Sources checked during preparation: [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/), [origin TLS parameters](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/), [Cloudflare headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/), [WebSocket interruptions](https://developers.cloudflare.com/network/websockets/). These are provider limitations, not newly implemented guarantees or permission for public exposure.
