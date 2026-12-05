# Penky — Stage12 local launcher checkpoint

## Scope and stop

**Stage11 remains human-accepted/closed. Stage12.1a's local-only production launcher is verified within its bounded preparation scope. Stop after final review/publication; no automatic next increment.** Base commit:`acba6c0`. The user approved Windows PC + Cloudflare Quick Tunnel preparation, one increment at a time—not public deployment/tunnel activation or release.

Start with [12.1a evidence/results](docs/evidence/stage-12-local-launcher/README.md), [operations](docs/deployment.md), [Stage12](docs/stages/stage-12.md), [approval](docs/open-decisions.md#stage12-windows-quick-tunnel-preparation) and [INDEX](docs/INDEX.md). Preserve approved MVP, existing rules/privacy/durability/recovery and all Stage11 evidence qualifications. No extra features, architecture expansion, speculative optimization or expanded certification.

## Delivered increment

- `src/production`: explicit DB/TLS/exact HTTPS origin, fixed loopback single HTTPS listener serving actual built assets and existing backend, minimal health/readiness and transport→host→pool shutdown. `npm start` uses emitted CLI. No Vite/plaintext/proxy trust/source-map/SPA fallback or public exposure.
- Additive reserved-path-fenced `TransportOptions.publicHttp`; all API/polling/upgrade Origin/auth/rate protections remain. Read-only `verifyMigrations` reuses the existing manifest and rejects missing/mismatched schema/PostgreSQL<18; startup never runs DDL. No wire, persistence-format, gameplay, timer, receipt or delivery-cap change.
- Config/static/real-PostgreSQL tests and actual-built Chromium two-seat create/join/start/draw/same-seat-and-match restart smoke; Node DB fixture is independent of build artifacts. Windows instructions and owning contracts updated.
- Concrete audit-blocker fix only: engine.io6.6.13, adapter2.5.9, ws8.23.1; Socket.IO/client stay4.8.4. Scoped `engine.io-client.ws:^8.23.1` override is necessary because current client6.6.8 still pins ws~8.21. No forced downgrade/new root dependency/major upgrade. Security refresh and CI fixture correction independently reviewed.

## Actual verification — reuse, do not repeat without relevant changes

- Post-security-refresh `npm run check`: **593 passes/19 explicit DB skips**, formatting/lint/types/builds passed. Existing>500KB bundle warning remains. Check is reused across the environment interruption; code/lock stayed unchanged.
- Settled post-refresh full real PostgreSQL/HTTPS/Socket.IO: **234 passes/2 optional capacity skips**, no failures/cancellation,210.4s.
- Settled post-refresh focused Chromium: **18/18**, one worker/no retries; includes the real built-production smoke plus17 existing Vite auth/connection cases. Not a full229-case browser campaign or human/deployed playtest.
- `npm audit --omit=dev`: **0 vulnerabilities**, after initial5 and intermediate3 high affected-package findings. No `audit fix --force`.
- Emitted CLI startup/root/health/readiness/private-path smoke passed with certificate-verified loopback test TLS and disposable DB; its own child was reaped. **Not proof of human Windows console-signal behavior.** The browser test exercises actual graceful server close/reopen and durable recovery.
- Initial type/lint failures, feature-absent reds, reproduced fresh-CI ENOENT red→green, interrupted post-refresh PostgreSQL/NUL capture and premature recovery-era DB failure/aborted browser are retained/qualified in the evidence. No partial run is counted as passed. All task processes were settled before final preflight/reruns.
- Independent implementation/follow-up reviews approved the CI/security corrections; final read-only result/log review found no issues and approved publication **only**, not deployment. Reviewers ran no tests. Local documentation checks passed:245 file targets exist (anchors not validated), targeted Prettier/diff checks, and PowerShell instruction syntax parsing without executing operations. Never infer commit/push from prose alone; live Git/final report own publication status.

## Exact next boundary

Finish only final documentation/result review and commit/push this verified increment, then stop. Next needs separate bounded continuation: portable Compose app/PostgreSQL persistent storage, separate deployment DB, explicit migration/backup/actual isolated restore tooling, followed by a precise verified/reviewed Cloudflare ingress/client-IP trust policy. Current launcher intentionally trusts no forwarded headers; tunnel users would share direct-peer budgets, so **it is not tunnel-ready**.

Confirm operator TLS/CA files, deployment volume/credentials/access, backup retention/restore owner and rollout/playtest window. Actual Windows Docker peer topology, native Windows console graceful shutdown, Cloudflare hostname changes/interruptions and deployed human multiplayer remain unverified. Do not guess a public origin or allow wildcard tunnel names. Do not run cloudflared, expose the app, or create/migrate valuable deployment storage without the corresponding explicit approval. No deployment DB was created/touched by tests.

## Environment cleanup

Only task-owned disposable PostgreSQL18.7 `penky-stage12-test` / `penky_stage12_test`, loopback55442, volume`penky-stage12-test-data` was targeted. Docker was unavailable after interruption; existing container/volume were inspected/reused. After final gates/CLI smoke SQL confirmed zero other clients; own container stopped, volume retained. Native inventory showed no task test/CLI process. Scratch smoke script removed. No public tunnel was started and no unrelated data was reset/deleted. Reconfirm [DB safety](docs/postgres.md) before future mutating runners; never run destructive tests on deployment/shared storage.
