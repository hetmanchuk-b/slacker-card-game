# Penky — Stage12.1b private storage checkpoint

## Objective and approval boundary

Finish **12.1b: private PostgreSQL persistence and explicit init/migration/backup/isolated-restore operator tooling**, then verify, document, commit/push and stop. The user accepted12.1a at `07fb853` and approved this next dependency-ready increment. Follow [AGENTS](AGENTS.md), [Stage12](docs/stages/stage-12.md), [D014](docs/open-decisions.md#stage12-windows-quick-tunnel-preparation), [roadmap](IMPLEMENTATION_PLAN.md), [operations](docs/deployment.md), [PostgreSQL safety](docs/postgres.md) and [INDEX](docs/INDEX.md).

No application service/binding change, proxy, tunnel, public deployment, actual deployment database or paid resource is authorized here. The verified loopback launcher cannot be reached through ordinary Docker bridge publishing; application-container reachability needs a separate explicit decision. Preserve accepted Stage11 and12.1a; do not reopen completed investigations.

## Git state — preserve all work

Branch `main`, HEAD/upstream `07fb853`; no new commit/push. Modified: `.gitignore`, `package.json`, this handoff and active-status documents. New/untracked: `.dockerignore`, `Dockerfile.tools`, `compose.storage.yml`, `deploy/`, `src/operations/`, `tests/deployment/`. `.gitattributes` was restored to its original global LF rule, not replaced with shell-only normalization. Verified launcher/server/game/runtime/persistence sources and dependency lock remain unchanged.

## Implemented and verified

- PostgreSQL18 private internal Compose network, no published ports, persistent named volume; opt-in non-root operator clients. Node24 tools artifact excludes source/tests/secrets and is not an application image.
- Explicit restricted-owner initialization, no password rotation/conflicting ownership adoption; existing migration/verification functions reused. Identifier/64-hex-secret validation has two focused passing tests.
- File-mounted custom-format binary backup plus checksum, exclusive destination; trusted-archive restore only to empty `_restore`/`_restore_test` databases, transactional and without destructive flags. Regular-file entrypoint guards prevent missing-script directories masquerading as successful shell runs.
- Bootstrap and corrected **full real Compose rehearsal passed**: persistence across recreation, separate source/restore networks/volumes, all public-table fingerprints, Unicode login continuity, exact history replay, reconnect and duplicate receipt; checksum/name/source/populated-target/no-overwrite refusals and source preservation. Only owned disposable resources were removed.
- Independent read-only reviewer `5cfdde6c-7269-4224-a862-eba3c41c4633` found no issues in storage/operator scope; documentation/results were pending. Subsequent test-only hardening still needs focused follow-up review.
- Fresh `npm run check` **passed:595 tests,19 DB skips,0 failures**, formatting/lint/types/builds. Existing bundle-size/npm configuration warnings remain nonblocking. Reuse unchanged12.1a PostgreSQL234/browser18/audit0 evidence; do not describe it as freshly rerun.

## Settled verification and evidence

Evidence directory: `C:/Users/Павел/AppData/Local/Temp/penky-storage/` (Git Bash `/tmp/penky-storage`). `bootstrap.exit=0`, `restore-fixed.exit=0`, `check-settled.exit=0`, **`rehearsal-settled.exit=0`**; corresponding logs retain results. Final hardened rehearsal passed under hostile inherited PENKY/COMPOSE settings: operator overrides stripped, local Docker context and private paths validated, specific refusal reasons checked, operation/cleanup errors preserved. Its owned projects/volumes/private files were removed; no PostgreSQL containers were listed at final inspection. Shell PID1093 is settled; no active mutating runner remains. `git diff --check` passed (existing CRLF→LF normalization warning only).

Preserve qualifications: first backup red exposed missing-script false success; first restore matched tables but fixture wrongly compared state after legitimate restart no-human suspension (corrected by checking replay before presence reconciliation, then pause/reconnect). Environment red aborted safely before provisioning. An intermediate repository gate failed `no-unsafe-finally`; fixed without weakening assertions. Failed-run private fixtures remain under `.local/storage-test-{3dbb15e9467f,485d2f62a093,80ecbf5ac385}`; remove only confirmed task-owned leftovers after resources settle, never general Docker prune.

## Remaining requirements

**Exact next step:** read the current `docs/deployment.md` and `docs/postgres.md`, then finish the Windows storage/operator runbook, including private secret generation, backup privacy/trusted archives/quiescence/retention and isolated restore. No current verification blocker remains; documentation/review/publication are incomplete. Reconcile INDEX and retain concise evidence with failed-run qualifications. Roadmap, Stage12 and D014 reflect12.1b active, not complete. Review final test hardening/docs/results, run only affected remaining checks, then commit/push verified related work and confirm upstream/clean state. Stop before application networking, tunnel trust or public exposure.
