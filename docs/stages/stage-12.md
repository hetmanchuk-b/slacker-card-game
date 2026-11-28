# Stage 12 — detailed requirements

**Class:** Active planned specification; implementation has not started. This migration grants no implementation or design approval. **Owner:** this file owns the stage requirements/dependencies/exit criteria below; the [roadmap](../../IMPLEMENTATION_PLAN.md) owns current status. Consult [shared completion gates](completion-gates.md) and the [documentation index](../INDEX.md) for applicable contracts.

The following body is extracted verbatim (apart from normalized line endings) from `IMPLEMENTATION_PLAN.md` at `9de7104`. Checkboxes record the original approval state, not newly completed implementation. Resolve open decisions through [the decision register](../open-decisions.md) and the referenced approved rules; never infer them from an archive.

---

## Stage 12 — End-to-end hardening and release

**Depends on:** Stages 11 and 11a.

- [ ] Automate all documented scenarios through the engine and critical flows through the browser.
- [ ] Add generated command sequences checking conservation of all 36 cards, correct turn ownership, fixed N, and replay determinism.
- [ ] Add adversarial tests for guessed card handles, non-owner rollback, duplicate messages, stale branches, and hidden information in logs/history.
- [ ] Test concurrency: final play vs claim, timeout vs vote, replacement vs reconnect, rollback vs pending commands.
- [ ] Test dropped messages, refresh, process restart, multiple disconnections, timer restoration, and post-result rollback.
- [ ] Run visual checks at 2, 4, and 8 seats on desktop and small screens; profile an 8-seat match.
- [ ] Configure deployment, TLS, database migrations/backups, health checks, and graceful shutdown/recovery.
- [ ] Keep production logs redacted; restrict access to stored private game state and randomness records.
- [ ] Document local setup, test commands, game operations, recovery, and deployment.
- [ ] Complete a manual multiplayer playtest including house rules, deliberate violations, withdrawal, bots, and rollback.

**Exit criteria:** CI is green; the full agreed ruleset is playable online; no known critical privacy, state-integrity, or recovery issue remains.

<!-- End of preserved source excerpt. -->
