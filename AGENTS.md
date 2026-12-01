# Penky — agent instructions

Applies to Pi and other coding agents/subagents in this repository. Preserve the approved product and implementation contracts; this file owns working practices, not game rules or a cumulative changelog.

## 1. Load context progressively

- Start with `HANDOFF.md` and the user's current task. Check Git status/recent commits and preserve existing work. Use the short `IMPLEMENTATION_PLAN.md` to identify the stage and approval boundary, then read its relevant `docs/stages/` specification.
- Use `docs/INDEX.md` to locate the owning contract. Read `README.md` for setup/commands, not as an implementation history. Do not recursively load `docs/`, source directories, archives or the full conversation into each context.
- Search headings, symbols, tests and callers before reading large files. Read relevant sections first, but complete specifications when correctness requires their full context. For gameplay, consult approved `docs/game-rules.md` and `docs/game-scenarios.md`; for interfaces, verify existing implementation/types/tests/callers rather than assuming features or commands exist.
- Architecture and specialized runtime/history/persistence/transport/browser documents own their respective contracts. `docs/open-decisions.md` owns recorded approvals; unresolved revision1.4 questions stay in the existing rules/stage decision workflow. If authoritative documents conflict, identify the conflict and request a decision before affected implementation.
- Archives are historical evidence, **not active instructions**. Old “next”, “stop”, missing-feature statements and quotas describe their checkpoint. Do not repeat completed investigations or reopen completed stages without concrete contradiction/regression evidence. Keep tool output focused: bounded search results, relevant source slices and log summaries, not large duplicated dumps.

## 2. Scope and pragmatic execution

- Prioritize MVP completion, correctness, security and maintainability. Work on one small, dependency-ready increment with observable acceptance criteria; prefer existing interfaces/configuration/dependencies and the simplest complete solution over speculative abstractions.
- Before substantial edits, state goal, touched modules, risks and verification. Obtain approval before changing gameplay rules, significant architecture, public contracts, persistence formats or adding major dependencies. A roadmap is not permission to invent unresolved behavior.
- Preserve current contracts unless explicitly required otherwise. No unrelated refactoring, frameworks, microservices, accounts, speculative optimization or premature scaling. Investigate performance only with evidence; distinguish actual MVP blockers from optional improvements and stop once evidence supports a decision.
- Follow stage dependencies and exit criteria. Do not build polished Three.js before equivalent functional multiplayer interaction works; do not start the next stage automatically. Revision1.4 repetition-result/minigame work remains gated by its documented unresolved decisions.
- Never expand scope silently or mark a stage complete because only unit tests/builds pass.

## 3. Non-negotiable architectural invariants

- **Engine:** `src/game` is deterministic and independent of sockets, databases, UI, system time and fresh randomness during replay. Inject time/randomness into decisions; accepted actions record all resulting events/random outcomes. A malformed/unauthorized rejection is distinct from an accepted, punishable game violation.
- **Runtime:** Serialize commands, deadlines, connection effects, claims, penalties and rollback per game. Preserve nested timer suspension/remainder, idempotent receipts, version checks and atomic action boundaries.
- **Persistence:** Commit authoritative state, events/history, receipts, branches and relevant runtime metadata atomically **before** acknowledgment/publication. Preserve deterministic replay, recovery, branch invalidation and rollback audit. PostgreSQL uses the existing `pg`/SQL design; no ORM without explicit approval.
- **Privacy:** Raw authority, event logs, history snapshots, private observations and card faces are never generic client/bot payloads. Use viewer-specific projections; hidden IDs stay opaque and face-independent. Apply equal redaction to errors, history, resync and reconnect.
- **Transport/identity:** Authenticate session-to-seat/owner binding server-side; never trust client actor/owner identity. Validate external payloads/evidence against server-owned history. Retries remain idempotent; invalidate obsolete-branch commands without suppressing intentional punishable out-of-turn attempts. Preserve ordered delivery or explicit reset, registration barriers, late authorization and active resource charges until settlement; dispatch completion is not scheduled-capture delivery.
- **Client/bots:** Server rules, randomness and timers are authoritative. UI may allow specified rule-breaking attempts. Bots receive only permitted seat observations/memory, never internal state; unknown knowledge is not reconstructed from private history. Preserve no-human suspension and atomic handback; clear stale interactions/animations after rollback/resync.

## 4. Verification

- Use test-first development for gameplay/regressions: failing observable test, smallest complete implementation, then refactor. Test public behavior, not helper call sequences; include invalid inputs/privacy, duplicate delivery, reconnect/recovery, timer edges and rollback where relevant.
- Use Node24+ and npm. `npm test` runs Node tests (DB suites explicitly skip without their environment). `npm run check` runs format/lint/types/tests/build; focused commands are `typecheck`, `lint`, `format:check`, `build`.
- Real PostgreSQL: `npm run test:postgres` requires `PENKY_TEST_DATABASE_URL` for a **confirmed disposable** database; see `docs/postgres.md`. Suites inject failures/corrupt frames/terminate writers. Never use shared/production/valuable databases or run destructive DB commands without confirming disposal safety. Do not overlap independent mutating runners.
- Run browser/transport/real-DB checks when the increment requires them; neither mocks nor a build prove those boundaries. Distinguish executed checks from skipped, unavailable or unrun checks. A timed-out command may leave children alive: settle/stop them before another competing workload. Do not count failed/empty/interrupted runs as passes or weaken assertions to pass.

## 5. Token-efficient delegation

- Main agent owns scope, integration, final verification and publication. Delegate only when it buys meaningful independent judgment, context isolation or parallelism: a read-only Scout for needed investigation, Planner for genuinely unclear dependencies, and focused independent Reviewer after nontrivial changes. Do not ask planners to reopen approved architecture.
- Give each child a bounded question, relevant paths/symbols, authority/edit boundary, constraints and expected concise output. Do not forward the entire conversation, roadmap history or source tree. Scouts cite concrete findings/files/symbols; reviewers inspect relevant diff, affected contracts/tests; no duplicated source/transcripts as handoff.
- Avoid redundant investigations. Parallelize disjoint read-only work or isolated independent write lanes; never let multiple writers touch overlapping files/shared state. Validate findings centrally before acting. Limit follow-up reviews to changed areas unless evidence justifies broader verification; no endless speculative review/fix cycles.

## 6. Documentation and publication

- Follow ownership in `docs/INDEX.md`: update the short roadmap/status, owning contract and rule-to-test coverage only when materially affected. Keep `HANDOFF.md` a compact replaceable checkpoint; link acceptance reports instead of copying their histories. Preserve approved requirements/decisions and failed-run qualifications when archiving evidence.
- After each verified increment, commit related changes/documentation and push to the configured upstream. Preserve unrelated work; never force-push without explicit approval. Report commit ID/push result. If verification/push is blocked, state exactly what is verified and what decision/environment is needed; do not claim completion.
- Final report: behavior/files changed, checks actually run (including skips), review findings/fixes, unresolved risks and next dependency-ready step. Stop at the agreed boundary rather than starting another stage.

## Language policy

- Always communicate in English, regardless of the user's input language.
- Use English for progress updates, explanations, status reports and final responses.
- Use English for documentation, code comments, commit messages and subagent communication.
- Prefer English in reasoning where supported.
- Do not switch languages unless explicitly requested.

## MVP-first development

Prioritize player-visible value and core playability.

Before expanding scope, determine whether the proposed
work is necessary for the playable MVP.

Defer nonessential features, speculative optimization,
and additional infrastructure.

Prefer the smallest sufficient implementation.

Do not compromise gameplay correctness, privacy,
security, or state integrity.

Do not reopen completed work without regression evidence.