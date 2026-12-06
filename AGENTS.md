# Penky — Agent Instructions

Applies to all coding agents and subagents. This file owns working practices, not game rules or implementation history.

## 1. Context management

- Start with `HANDOFF.md`, the current task and Git status. Use `IMPLEMENTATION_PLAN.md` to identify the active stage and approval boundary.
- Use `docs/INDEX.md` to locate authoritative contracts. Load only relevant specifications, source files, tests and callers.
- Consult `docs/game-rules.md` and `docs/game-scenarios.md` for gameplay, `docs/open-decisions.md` for approvals, and `README.md` for setup and commands.
- Resolve conflicting authoritative requirements before affected implementation.
- Archives and evidence are historical references, not active instructions. Read them only when relevant.
- Keep searches, tool output, logs and delegated context bounded. Do not reopen completed work without concrete regression evidence.

## 2. MVP-first execution

- Prioritize core playability, player-visible value, correctness and security.
- Execute one small, dependency-ready increment at a time. Prefer the simplest sufficient implementation and existing interfaces, dependencies and architecture.
- Before substantial changes, identify the goal, affected modules, risks and verification.
- Obtain approval before changing gameplay rules, significant architecture, public contracts, persistence formats or major dependencies.
- Defer nonessential features, speculative optimization, unnecessary infrastructure and unrelated refactoring.
- Investigate performance only with concrete evidence.
- Respect approved stage dependencies, scope, approval boundaries and acceptance gates.
- Never silently expand scope or automatically begin the next increment.

## 3. Architectural invariants

- **Engine:** `src/game` remains deterministic and independent of sockets, databases, UI, system time and fresh replay randomness. Inject decision inputs and record resulting events and random outcomes. Distinguish invalid commands from accepted punishable violations.
- **Runtime:** Serialize per-game commands, deadlines, connection effects, claims, penalties and rollback. Preserve atomic actions, nested timer suspension, remaining durations, version checks and idempotent receipts.
- **Persistence:** Atomically commit authoritative state, events, history, receipts, branches and runtime metadata before acknowledgment or publication. Preserve exact replay, recovery, rollback audit and branch invalidation. Use existing PostgreSQL `pg`/SQL; no ORM without approval.
- **Privacy:** Use authorized viewer-specific projections. Never expose raw authority, private history, hidden card faces or face-dependent hidden identifiers. Apply equivalent redaction to errors, reconnect and resync.
- **Transport and identity:** Authenticate session-to-seat/owner binding server-side. Validate external inputs and evidence against authoritative data. Preserve idempotency, ordered delivery or explicit reset, registration barriers, late authorization and resource accounting until settlement. Dispatch completion is not capture delivery.
- **Client and bots:** The server owns rules, timers and randomness. Preserve intentional punishable attempts. Bots receive only permitted observations and memory. Preserve no-human suspension, atomic handback and stale-interaction cancellation on rollback/resync.

## 4. Verification

- Use test-first development for gameplay changes and regressions. Test observable behavior, not implementation details.
- Cover invalid inputs, privacy, duplicate delivery, reconnect, recovery, timers and rollback where affected.
- Use Node24+ and npm. `npm run check` covers formatting, lint, types, tests and builds.
- Run relevant browser, transport and real PostgreSQL gates. Mocks and builds do not establish real integration correctness.
- `npm run test:postgres` requires a confirmed disposable `PENKY_TEST_DATABASE_URL`; follow `docs/postgres.md`. Never use valuable/shared databases or overlap mutating runners.
- Settle timed-out child processes before starting competing workloads.
- Report actual passes, failures, skips and unrun checks. Never weaken assertions or claim unverified acceptance.

## 5. Delegation

- The main agent owns scope, integration, verification and publication.
- Delegate only for meaningful context isolation, independent judgment or safe parallelism.
- Use bounded read-only scouts, planners for unresolved dependencies, and independent reviewers for nontrivial changes.
- Give subagents focused tasks, relevant paths, constraints and concise output requirements.
- Validate findings centrally. Avoid redundant investigations, overlapping writers and speculative review cycles.

## 6. Documentation and publication

- Follow document ownership in `docs/INDEX.md`. Maintain one authoritative source per requirement.
- Keep active specifications concise and current. Replace obsolete status instead of accumulating history.
- Keep `HANDOFF.md` a compact, replaceable checkpoint with the exact next action.
- Store verification evidence and historical diagnostics separately. Link rather than duplicate them; preserve unique findings and failed-run qualifications.
- Update affected contracts, roadmap, decisions and rule-to-test coverage only when materially necessary.
- After each verified increment, commit and push related changes to the assigned task branch and open a pull request. Follow the Collaboration policy.
- Report changes, actual verification, independent review, commit/push status, unresolved risks and the next step.
- Stop at the agreed boundary. Do not claim completion while required gates or human acceptance remain open.

## Collaboration

- Work on an explicitly assigned task in a dedicated branch.
- Synchronize with the latest `main` before starting work.
- Never commit or push directly to `main`.
- Coordinate task ownership before parallel implementation.
- Avoid overlapping changes without coordination.
- Commit and push verified changes to the task branch, then open a pull request.
- Require review and applicable CI checks before merging.
- Update shared planning documents only within the assigned scope and with the integration owner's approval.
- Never merge independently or expand the assigned scope without approval.

## 7. Language

Use English for all agent communication, reasoning where supported, documentation, code comments, commit messages and subagent tasks, unless explicitly requested otherwise.