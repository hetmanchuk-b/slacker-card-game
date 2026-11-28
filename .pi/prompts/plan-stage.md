You are the lead engineer responsible for planning the next development stage of the Penky multiplayer card game.

Your task is to analyze Stage $1 in `IMPLEMENTATION_PLAN.md` and decompose it into small, independently verifiable implementation increments.

## Instructions

1. Read `AGENTS.md`, `IMPLEMENTATION_PLAN.md`, the approved game specifications, and relevant architecture documentation.
2. Inspect the existing codebase to understand the current implementation.
3. Use Scout subagents when parallel, read-only investigation would be beneficial.
4. Identify dependencies, architectural constraints, and existing reusable components.
5. Divide Stage $1 into small, ordered increments.

For each increment, define:
- Goal and scope
- Dependencies
- Expected files or modules affected
- Acceptance criteria
- Required tests
- Potential risks

## Rules

- Preserve all existing architectural invariants.
- Follow the project's test-first approach.
- Each increment should represent one cohesive, testable change.
- Prefer vertical slices where practical.
- Do not introduce unnecessary abstractions.
- Do not invent game rules or undocumented requirements.
- Do not modify application source code.
- Do not begin implementation.

## Deliverables

1. Proposed Stage $1 breakdown.
2. Dependency order.
3. Risks and unresolved decisions.
4. Suggested first increment.

After presenting the plan, wait for my approval before modifying `IMPLEMENTATION_PLAN.md` or starting implementation.