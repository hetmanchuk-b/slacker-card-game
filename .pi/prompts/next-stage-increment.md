Continue development of the Penky multiplayer card game.

Follow `AGENTS.md`, `IMPLEMENTATION_PLAN.md`, approved game specifications, and existing architectural decisions.

## Workflow

1. Read the relevant documentation and inspect the current implementation.
2. Identify the next incomplete, dependency-ready increment from the approved implementation plan.
3. Use a Scout subagent if additional codebase investigation is needed.
4. Confirm the increment's scope, dependencies, and acceptance criteria.
5. Implement only that increment, following the project's test-first approach.
6. Use an independent Reviewer subagent to examine the implementation.
7. Address confirmed review findings.
8. Run relevant tests and `npm run check`.
9. Run additional integration tests when required by the increment.
10. Update the implementation plan and test coverage documentation to reflect verified progress.

## Constraints

- Do not implement multiple increments in one run.
- Do not expand the approved scope without permission.
- Preserve all architectural and game-rule invariants.
- Never expose hidden game information.
- Do not introduce unnecessary dependencies or abstractions.
- Do not allow parallel agents to modify overlapping files.
- Do not mark work complete unless its acceptance criteria are satisfied.
- Stop and ask for approval before significant architectural or game-rule changes.

## Final Report

- Completed increment
- Implementation summary
- Files changed
- Test and verification results
- Review findings and fixes
- Remaining risks
- Next recommended increment

Stop after completing the current increment. Do not automatically proceed to the next one.