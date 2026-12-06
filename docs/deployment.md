# Production preparation — local Windows launcher and private storage

**Owner:** production startup/configuration and operator instructions. [Stage12](stages/stage-12.md) owns execution/acceptance gates; [D014](open-decisions.md#stage12-windows-quick-tunnel-preparation) owns the current approval.

**Delivered preparation scope:** 12.1a supplies the provider-independent built-client + existing backend on one **loopback HTTPS** listener. 12.1b supplies separate private PostgreSQL storage and explicit operator tooling below. No Vite, reverse proxy, plaintext backend, implicit migrations or forwarded-header trust. **General public deployment remains gated.** The owner separately approved the current [named two-player temporary session](evidence/two-player-playtest/README.md); that evidence/private operator record owns its exact composition, URL and stop procedure. The preparation commands below do not authorize starting another tunnel.

The accepted target is the operator's Windows PC with Cloudflare Quick Tunnel, no paid host/VPS/domain. Private storage is not yet connected to the launcher: the storage network is internal and PostgreSQL publishes no host port. Application packaging/reachability and the verified tunnel/client-IP trust policy require separate approved work. Only disposable databases are used by the storage rehearsal; no actual deployment database has been provisioned by this work.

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

Prerequisites: installed Node24+, npm and a separately provisioned local PostgreSQL18 deployment database reachable by the loopback launcher, with persistent storage. The private Compose database below deliberately has no host endpoint and cannot serve this host launcher yet. Do not add a database port or change application binding to connect them under this increment. Do not point these commands at unrelated data. Keep DB inaccessible publicly; never tunnel its port. Valuable playtest data still requires approved connectivity, backup ownership/retention and deployment gates.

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

**Update:** stop admission/launcher, take and verify the agreed backup, select the reviewed compatible candidate, `npm ci`, `npm run build`, explicitly migrate only if the reviewed runbook requires it, then start and check readiness/recovery. The private storage tooling below has a disposable restore rehearsal; this does not verify an update of a connected deployment. **Do not perform a valuable-data update before the deployment-specific gates.** Do not downgrade schema/history formats or delete branches/frames; ambiguous commits recover via existing durable receipts, not retries under new IDs.

## Windows private storage and operator runbook — 12.1b

Use PowerShell 7, Docker Desktop in Linux-container mode with Compose, and the repository root. `compose.storage.yml` provides PostgreSQL18 on one internal network, no published ports and a named `pgdata` volume mounted at `/var/lib/postgresql`. It is separate from the disposable tmpfs in `compose.test.yml`. Opt-in `tools`, `backup` and `restore` clients run non-root with read-only root filesystems. `Dockerfile.tools` is an operator image, not an application service; it excludes source/tests/dev fixtures/secrets from the final image. Images track major tags (`postgres:18-alpine`, `node:24-alpine`), not immutable release digests; record resolved image IDs for a later deployment candidate.

### Private files and explicit project identity

These examples prepare files only; the operator must approve the actual storage identity and inventory existing data before provisioning. Use a fresh private terminal: inherited `PENKY_*`/`COMPOSE_*` environment values override an env file. Stop if any are set; also reject `DOCKER_HOST` and confirm a local `npipe://` or `unix://` Docker context. Never select a remote/shared daemon for rehearsal. Do not print expanded Compose configuration or secret values into reports.

```powershell
if (Get-ChildItem Env: | Where-Object Name -Match '^(PENKY_|COMPOSE_)') {
  throw 'Use a fresh terminal without inherited PENKY/COMPOSE overrides'
}
if ($env:DOCKER_HOST) { throw 'Select a local Docker context; remove DOCKER_HOST' }
$endpoint = docker context inspect --format '{{json .Endpoints.docker.Host}}'
if ($LASTEXITCODE -ne 0 -or ($endpoint | ConvertFrom-Json) -notmatch '^(npipe|unix)://') {
  throw 'A local Docker Desktop/Engine context is required'
}
$storageRoot = Join-Path $PWD 'deploy/local'
if (Test-Path -LiteralPath $storageRoot) {
  throw 'Existing private configuration: inspect it; never overwrite secrets or adopt storage'
}
New-Item -ItemType Directory -Path $storageRoot | Out-Null
# Restrict Windows host access; Compose file secrets do not encrypt the host files.
$accountSid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
icacls.exe $storageRoot /inheritance:r /grant:r "*${accountSid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Private directory ACL setup failed' }
New-Item -ItemType Directory -Path (Join-Path $storageRoot 'backups') | Out-Null
function New-PenkySecret([string]$Path) {
  $bytes = [byte[]]::new(32)
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $hex = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
  # Exactly 64 ASCII hex bytes, no BOM/newline; exclusive creation.
  $stream = [IO.File]::Open($Path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
  try { $stream.Write([Text.Encoding]::ASCII.GetBytes($hex), 0, 64) }
  finally { $stream.Dispose(); [Array]::Clear($bytes, 0, $bytes.Length); $hex = $null }
}
New-PenkySecret (Join-Path $storageRoot 'admin-password.txt')
New-PenkySecret (Join-Path $storageRoot 'owner-password.txt')
Copy-Item -LiteralPath deploy/storage.env.example -Destination (Join-Path $storageRoot 'storage.env')

$storageProject = 'penky-storage'
$storageEnv = Join-Path $storageRoot 'storage.env'
function Invoke-PenkyStorage([string]$Project, [string]$EnvFile, [string[]]$Command) {
  docker compose --project-directory "$PWD" -p $Project --env-file $EnvFile -f compose.storage.yml @Command
  if ($LASTEXITCODE -ne 0) { throw "Storage command failed for $Project; stop and inspect privately" }
}
```

Keep the same project name, env file, database and role names for every restart/update. Review `storage.env` before proceeding: paths are relative to the repository project directory; use forward slashes for absolute Windows paths. Defaults are `penky_playtest` / `penky_owner`, with non-root UID/GID1000 on Docker Desktop. On Linux use the intended non-root account's UID/GID and give that account access to the backup directory/files; Windows ACLs require native Windows validation, not POSIX `chmod`. Docker Desktop must be able to read the protected bind files. Do not solve permissions failures by publishing ports, using privileged/root operator clients or making private files public.

Secret files are mounted read-only at `/run/secrets`; they remain readable by the appropriate container processes and host Docker administrators. Keep them out of Git, shell history, screenshots and shared logs. The admin password initializes a new cluster; changing its file does not rotate an existing cluster password. `tools init` also refuses mismatched existing owner credentials or conflicting database ownership; it never rotates passwords or silently adopts privileged roles. Rotation/recovery requires a separately reviewed operation. Do not erase a volume to fix authentication.

### Initialize, migrate, verify and stop

Only for the intended, inventoried private project:

```powershell
Invoke-PenkyStorage $storageProject $storageEnv @('build', 'tools')
Invoke-PenkyStorage $storageProject $storageEnv @('up', '-d', '--wait', 'postgres')
Invoke-PenkyStorage $storageProject $storageEnv @('run', '--rm', 'tools', 'init')
Invoke-PenkyStorage $storageProject $storageEnv @('run', '--rm', 'tools', 'migrate')
Invoke-PenkyStorage $storageProject $storageEnv @('run', '--rm', 'tools', 'verify')
# Normal storage stop/restart preserves the named volume:
Invoke-PenkyStorage $storageProject $storageEnv @('stop', 'postgres')
Invoke-PenkyStorage $storageProject $storageEnv @('up', '-d', '--wait', 'postgres')
```

`init` explicitly creates a restricted login/database owner (no superuser, role/database creation, replication, bypass-RLS or role memberships). `migrate` reuses the existing checksum/advisory-lock transaction; `verify` is read-only and checks the exact manifest/PostgreSQL minimum. Repeat init/migrate with the same valid identity is supported. `verify` alone does not validate every stored match or prove replay/recovery. No startup auto-migration or application connection is introduced.

`stop` or `down` without volume deletion retains data; preserve the project identity when bringing it back. **Never use `down --volumes`, `docker volume rm`, general prune or test runners against this storage.** The automated rehearsal's deletion is limited to its own newly created disposable projects. Do not copy raw live PostgreSQL volume files as a logical backup.

### Quiescent private backup

Schedule a maintenance window, stop admission and gracefully stop/checkpoint every application writer, then keep all database clients stopped until backup ends. The script checks for other clients, but that check is a point-in-time guard, not an admission lock. Prevent reconnecting clients and concurrent init/migrate/restore/backup jobs. Never force-terminate another writer to make the check pass.

```powershell
$backupName = 'penky-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss').ToLowerInvariant()
Invoke-PenkyStorage $storageProject $storageEnv @('run', '--rm', 'backup', $backupName)
```

Success creates a new exclusive `backups/<name>/archive.dump` plus `sha256.txt`, directly through a bind mount. Names must start `penky-`, contain only lowercase letters/digits/hyphens and be7–80 characters. No binary data crosses PowerShell redirection or a text pipeline. The custom archive is checked with `pg_restore --list`; an existing destination is never overwritten. A failed operation removes only its newly created partial destination; a pre-existing destination is preserved. A checksum detects corruption, not provenance, authenticity or executable-SQL safety. Backups contain private accounts, credential hashes, hidden cards and complete histories; protect the entire directory and any copies with restricted ACLs and encrypted storage/transfer. Backups themselves are not encrypted by these scripts.

Before valuable data is admitted, assign a backup/restore owner, frequency, retention period, protected off-host copy destination and periodic isolated-restore schedule. Keep a known-restorable copy before maintenance and retain older compatible candidates/backups until the replacement is verified. No automatic retention/deletion or frame/branch compaction is implemented. A same-PC backup does not survive loss of that PC/disk. Delete only explicitly inventoried expired backup directories under the agreed retention policy; never reset a database to reclaim backup space.

### Trusted archive to a separate empty restore project

Restore only archives produced by this trusted operator workflow. `pg_restore` executes archive SQL; never restore an untrusted user-supplied archive. Use a separate project, network, volume and database ending `_restore` or `_restore_test`. Leave the source stopped/quiescent and keep the target disconnected from applications. The target is initialized but **must not be migrated** before restore, because a populated target is refused. The archive excludes owner/privilege restoration and role credentials, so create the restricted target owner with its own secrets first. Keep the backup mount read-only for restore.

```powershell
New-PenkySecret (Join-Path $storageRoot 'restore-admin-password.txt')
New-PenkySecret (Join-Path $storageRoot 'restore-owner-password.txt')
$restoreProject = 'penky-restore'
$restoreEnv = Join-Path $storageRoot 'restore.env'
if (Test-Path -LiteralPath $restoreEnv) { throw 'Inspect the existing restore target first' }
$restoreSettings = (Get-Content -LiteralPath $storageEnv) -replace '^PENKY_DATABASE=.*$', 'PENKY_DATABASE=penky_playtest_restore'
$restoreSettings = $restoreSettings -replace '^PENKY_ADMIN_PASSWORD_FILE=.*$', 'PENKY_ADMIN_PASSWORD_FILE=./deploy/local/restore-admin-password.txt'
$restoreSettings = $restoreSettings -replace '^PENKY_OWNER_PASSWORD_FILE=.*$', 'PENKY_OWNER_PASSWORD_FILE=./deploy/local/restore-owner-password.txt'
[IO.File]::WriteAllLines($restoreEnv, $restoreSettings, [Text.UTF8Encoding]::new($false))
Invoke-PenkyStorage $restoreProject $restoreEnv @('build', 'tools')
Invoke-PenkyStorage $restoreProject $restoreEnv @('up', '-d', '--wait', 'postgres')
Invoke-PenkyStorage $restoreProject $restoreEnv @('run', '--rm', 'tools', 'init')
# Use the trusted existing backup name from above; no migrate before restore.
Invoke-PenkyStorage $restoreProject $restoreEnv @('run', '--rm', 'restore', $backupName)
Invoke-PenkyStorage $restoreProject $restoreEnv @('run', '--rm', 'tools', 'verify')
Invoke-PenkyStorage $restoreProject $restoreEnv @('stop', 'postgres')
```

Restore validates the checksum/regular files, restricted owner, absent clients and empty target, then uses `--single-transaction --exit-on-error --no-owner --no-privileges`; it has no `--clean`, `--create`, forced termination or source replacement. On failure stop and inspect privately; do not rerun migrations, empty the source or add destructive flags. Preserve the failed isolated target until diagnosed. On success, manifest verification is only the first check: validate expected data, current-format replay, identity/seat continuity and retained duplicate receipts in an isolated compatible application environment before considering promotion. The automated [storage evidence](evidence/stage-12-private-storage/README.md) establishes those properties for a trusted disposable fixture, not arbitrary live archives or a human-completed match.

There is no automatic restore promotion, schema downgrade or live rollback. Keep source storage intact; a later approved recovery plan must name the compatible candidate, target and exact cutover. Native Windows ACL handling, host console shutdown and a connected application's recovery remain operator/deployment checks, not claims made by this runbook's syntax validation.

### Disposable rehearsal

`npm run test:storage` builds the tools image and creates fresh random `penky-storage-test-*` / `penky-restore-test-*` projects with dedicated `_test` databases, private files and volumes. It strips inherited `PENKY_*`/`COMPOSE_*`, validates local Docker context/configuration, checks persistence/private topology, archive/refusals, full public-table fingerprints, Unicode login, replay/reconnect/duplicate receipts, then deletes only its owned disposable resources. Run it alone on the local daemon; never overlap mutating runners. Failed runs retain private `.local/storage-test-*` files and report cleanup errors: settle all child/container work and inspect exact ownership before cleanup. Docker images/build cache are retained. Existing CI does not run this gate; read the linked evidence and its limitations rather than treating ordinary unit/build success as storage integration evidence.

## Tunnel and Compose work remaining — stop before public exposure

The subsequent bounded increment must establish and test the following before an exposure command is documented/approved:

1. Propose application packaging/reachability compatible with the existing loopback TLS launcher and the delivered private PostgreSQL storage. Ordinary bridge publishing cannot reach a container listener bound to `127.0.0.1`; resolve that decision explicitly before implementation. Preserve the dedicated persistent volume, restricted secrets and explicit migration/backup/restore tooling. Do not publish PostgreSQL or reuse test tmpfs.
2. A local, non-public Docker Desktop topology check: the container's observed peer may be a bridge/backend address, not host loopback. A gateway address alone is not proof a request came from cloudflared. Define and independently review the exact trusted-ingress policy before changing the current no-proxy-trust contract.
3. Preserve TLS to the Node origin. Cloudflared supports an HTTPS origin with a private CA bundle and expected certificate hostname; retain origin certificate verification. Do not add insecure backend mode or an unnecessary reverse proxy. Verify installed cloudflared version/flags locally before publishing an operator command.
4. Trust a single validated `CF-Connecting-IP` **only after** proving the restricted ingress hop; ignore `X-Forwarded-For`/scheme/Host as authority, reject ambiguous/malformed IP values, and use the result consistently for all connection/HTTP/issuance/auth buckets. Test spoofed/untrusted peers and both Socket.IO transports. Provider-specific configuration stays outside engine/runtime/persistence.
5. Obtain explicit deployment approval after the local candidate/storage/TLS/proxy gates and independent review. The tunnel is public as soon as it starts, even before the URL is shared; do not start one merely to discover a hostname during preparation.

### Temporary names and interruptions

A Quick Tunnel gets a new `trycloudflare.com` hostname each time it is created. After approved exposure, record its assigned exact HTTPS origin, stop/reconfigure/restart the app with that single origin, verify the approved path and only then invite players. Never allow `*.trycloudflare.com`, infer an origin from forwarded headers or retain every old tunnel origin. A later runbook must define the approved temporary-unavailable interval while the new name is learned; no automatic hostname discovery/tunnel launch is implemented now.

Host-only cookies, local storage, lobby bookmarks and in-memory drafts are origin-scoped. On a changed hostname, players need the new URL, their existing name/PIN and the retained lobby reference to restore the **same DB identity/seat/owner**; do not invent cookie migration, new identities, PIN recovery or cross-origin authority. Login rotation invalidates obsolete credentials under existing policy. Record necessary room references before ending a tunnel; credentials/room details must not be posted in public logs.

Cloudflare may interrupt WebSockets when its service restarts; Quick Tunnels have no uptime guarantee, allow200 in-flight requests and do not support SSE. Treat interruption as ordinary uncertainty/disconnect: stop stale/private interactions, explicitly reconnect/resync and retry only the original retained intent where the current UI permits. Keep Node/PostgreSQL running across a transient tunnel interruption; no gameplay timers/receipts/queue-budget changes or capacity claims. Sleeping/rebooting the Windows host is also an interruption, not continuous hosting. A stable future VPS can reuse the same launcher/contracts after its separately approved binding/ingress/storage configuration.

Sources checked during preparation: [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/), [origin TLS parameters](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/), [Cloudflare headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/), [WebSocket interruptions](https://developers.cloudflare.com/network/websockets/). These are provider limitations, not newly implemented guarantees or permission for public exposure.
