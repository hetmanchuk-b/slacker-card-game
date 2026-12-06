# Penky

A multiplayer card game for 2–8 players. The server owns rules, randomness, timers and history; players can deliberately attempt specified violations and receive in-game consequences. Private cards stay private across live play, reconnect and owner rollback.

## Status and stack

Stages1–10 are complete within their documented scope: deterministic engine, durable recovery/history/rollback, authenticated multiplayer transport, functional browser UI and constrained bots. **Stage11 is formally closed for the approved MVP after explicit human whole-shell acceptance of candidate `847fa53`.** The accepted shell includes minimal name/PIN authentication/forms/table names, stable guest-session continuity and revision1.3 results. [Stage11/R4/R7 evidence](docs/evidence/stage-11-shell-wip/r4-r7/README.md) retains failed-run, composite-test, skip and fixture qualifications. Stage11a (entire minigame and associated revision1.4 results) is deferred post-MVP and is not a release prerequisite. Stage12 separates essential secure deployment, critical integration/recovery gates and a real manual multiplayer playtest from deferred production hardening. Stage12 preparation is approved for the operator's Windows PC/Cloudflare Quick Tunnel target. 12.1a supplies the accepted local-only production launcher; 12.1b adds private persistent Compose PostgreSQL and explicit migration/backup/isolated-restore tools with a [Windows runbook and limits](docs/deployment.md#windows-private-storage-and-operator-runbook--121b). Application connectivity and tunnel/client-IP trust remain separately gated. Do not deploy without explicit approval. See the [roadmap](IMPLEMENTATION_PLAN.md) for remaining gates; future rules are not silently active.

Implemented stack: TypeScript, Node.js, React/Vite, Socket.IO, PostgreSQL through `pg`/SQL, Node test runner and Playwright. Direct Three.js supplies the table overview and deck/own-stump raycasts through existing client commands, with equivalent deck dragging, cosmetic deck/own-hand previews and committed dealing/play/bottom-pickup/legal-stump-opening/penalty-transfer/discard motion with local rejection settling; it is not gameplay authority. [11.10 acceptance](docs/stage-11-10-acceptance.md) records its scope and checks. There are no external authentication/matchmaking services. [Local production startup](docs/deployment.md) serves built assets and the existing backend over one loopback HTTPS listener; it is not public deployment approval. Automated Chromium acceptance is not native-device/manual usability or production certification; see [Stage10 acceptance](docs/stage-10-acceptance.md) for verified scope and operational limits.

## Local development

Requirements: **Node.js24+ and npm**. Docker is needed for the supplied disposable PostgreSQL test setup; Chromium is needed for browser tests.

```sh
npm ci
npm run check  # normal gate when PENKY_TEST_DATABASE_URL is not configured
```

The functional browser development launcher requires an intended development database and private local TLS files. Follow [loopback HTTPS setup](docs/browser-client.md#loopback-https-development) and [PostgreSQL migrations/setup](docs/postgres.md) before:

```sh
npm run dev
```

It runs the real HTTPS/WSS frontend/backend from source. Do not disable global TLS verification or expose development/test fixtures publicly. `npm run build` also emits the production CLI; it does not provision a database, Compose deployment or tunnel. For the local production path, follow [Windows operations](docs/deployment.md), then `npm start` with explicit TLS/origin/database configuration. Do not run destructive tests against that separate deployment database.

## Checks and verification

| Command | Purpose |
| --- | --- |
| `npm test` | Node tests; DB suites explicitly skip without the configured test DB |
| `npm run typecheck` | Server/client/test type checks |
| `npm run lint` / `npm run format:check` | Static/style checks |
| `npm run format` | Format source/configuration |
| `npm run build` | Server and browser builds |
| `npm run check` | Format, lint, types, Node tests and build |
| `npm run test:postgres` | Required-config real PostgreSQL suite |
| `npm run test:storage`                  | Isolated private Compose storage/backup/restore rehearsal; creates and deletes only its own disposable projects |
| `npm run test:browser` | Real Chromium/HTTPS/PostgreSQL suite |

Database suites inject failures, corrupt frames and terminate writers. **Use only a confirmed disposable `_test` database; never a shared or valuable DB.** Run independent mutating suites serially. See [database safety and commands](docs/postgres.md#local-disposable-database) and [browser verification](docs/browser-client.md#verification).

```sh
npm run db:test:up
export PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55432/penky_test'
npm run test:postgres
npx playwright install chromium
npm run build  # the production smoke test uses actual built assets, not Vite
npm run test:browser
npm run db:test:down
```

For the extended Stage10 repeated/concurrent functional acceptance, set `PENKY_ACCEPTANCE_CAPACITY=1`; those optional cases otherwise explicitly skip. [The acceptance report](docs/stage-10-acceptance.md#final-gates-and-reproduction) owns exact prior gate counts, resource measurements and caveats. Shell/PowerShell setup differences are documented in the linked guides.

## Navigate the repository

- [HANDOFF.md](HANDOFF.md): current replaceable checkpoint and exact next step.
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md): short stage roadmap, dependencies and approval gates.
- [AGENTS.md](AGENTS.md): working practices and non-negotiable correctness/privacy guarantees.
- [docs/INDEX.md](docs/INDEX.md): progressive router to current contracts, detailed stage specifications, decisions, coverage and historical evidence.
- [Game rules](docs/game-rules.md) and [scenarios](docs/game-scenarios.md): authoritative approved gameplay, including explicitly deferred requirements.

Read only the stage/contract sections needed for the current task; do not preload the historical journal. Module/API details belong to [architecture](docs/architecture.md) and its linked contract owners, not this introduction. Raw engine state, events and history are private server data, never generic client or bot payloads.
