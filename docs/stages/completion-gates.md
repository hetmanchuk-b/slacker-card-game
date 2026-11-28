# Shared milestones and completion gates

**Class:** Active cross-stage acceptance requirements. Milestone definitions below are not completion claims. **Owner:** this file owns the stage requirements/dependencies/exit criteria below; the [roadmap](../../IMPLEMENTATION_PLAN.md) owns current status. Consult [shared completion gates](completion-gates.md) and the [documentation index](../INDEX.md) for applicable contracts.

The following body is extracted verbatim (apart from normalized line endings) from `IMPLEMENTATION_PLAN.md` at `9de7104`. Checkboxes record the original approval state, not newly completed implementation. Resolve open decisions through [the decision register](../open-decisions.md) and the referenced approved rules; never infer them from an archive.

---

## 3. Milestones

| Milestone | Completed stages | Demonstrable result |
| --- | --- | --- |
| A — Rules engine | 1–5 | Deterministic game with all core rules and punishments |
| B — Recoverable runtime | 6–7 | Correct timers, durable branches, restart, owner rollback |
| C — Functional online game | 8–10 | Full multiplayer table, chat, history, reconnection, bots |
| D — Three.js game and post-game minigame | 11, 11a | 3D multiplayer presentation and the agreed deck-strike minigame |
| E — Release candidate | 12 | Tested, deployable, observable complete game |

## 4. Completion checklist

- [ ] Every agreed rule has an executable test or a documented manual social-rule check.
- [ ] Every documented scenario is represented in the test matrix.
- [ ] Hidden information remains private in live play, reconnects, logs, and every history branch.
- [ ] Intended illegal actions are possible and receive the agreed consequences.
- [ ] Replay, rollback, random outcomes, timers, and repetition counts behave consistently.
- [ ] Full matches work at every supported seat count, not only 2 and 4.
- [ ] The post-game minigame follows the confirmed strike, dodge, card-count, and multiple-loser rules; revision 1.4 outcomes are covered by tests.
- [ ] Documentation matches shipped behavior; no unapproved gameplay changes were introduced.
