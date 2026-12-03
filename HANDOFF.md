# Penky — fresh-session handoff

## Objective and Git state

Finish the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

This checkpoint implements approved **player-facing Chat exclusion only**, based on `a3ee68b` on `main`. Publication status/commit is reported in the continuation's final response; confirm using live Git status/log. No unrelated work was present at entry. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

- Default development/production clients do not render the Chat button, chat panel/forms/messages or retained-chat evidence choice. Spoken/action evidence and existing room/procedure/history/native controls remain. No penalty/rule/protocol/persistence change.
- Retained chat implementation, shared connection methods, validators, storage/contexts/privacy and every prior test remain. Explicit `legacyChatTest` enables the original UI only in an isolated loopback browser-test development composition. No player URL/storage/window/environment toggle; production `DEV` guard strips the UI/test switch. Do not mistake these legacy-composition tests for current default-MVP coverage.
- Test-first absence checks cover1440/360px entry/room/graphical match/Procedures/graphics-loss fallback/disconnect. Current table-hand keyboard and2/4/8 public-panel tests use the default-off client. Independent read-only review found no issues; reviewer ran no checks.
- Fresh `npm run check`: formatting/lint/types, **579 Node passes/9 DB skips**, both builds. Production JS1064.48KB/gzip267.66KB retains the>500KB warning; audit confirms original Chat UI labels/test switch absent.

[Chat-exclusion evidence](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md) owns commands, two captures, TDD and actual verification boundaries. Prior [face integration](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md) and [committed-table continuity](docs/evidence/stage-11-shell-wip/committed-table/README.md) remain valid within their recorded qualifications. The user explicitly accepted **face appearance and reported flicker** after `9c6eb41`; do not reopen without concrete regression evidence.

## Verification limits / blockers

- Focused default-exclusion/retained-chat batch8/8 passed. Broad affected batch **45/46 passed**; one8-seat legacy spoken-claim case disconnected while observing its queued ballot. Unchanged focused follow-up passed1/1; cause is undiagnosed, **no clean46-case gate is claimed**. All3 retained2/4/8-seat real HTTPS/PostgreSQL full matches passed afterward in the legacy Chat composition, not default-MVP full-match certification.
- Broader interaction, wood/coherence/room/whole-shell acceptance, R4/R7/12 critical gates, deployment/recovery and real manual multiplayer remain incomplete. No standalone destructive DB, whole-browser, bootstrap or successor gate was newly run. Prior85-case table/bootstrap qualification remains in its evidence report; this increment does not replace it.
- No physical-device/other-engine certification. Existing bundle-size warning is not permission for speculative optimization.

## Exact next approved step

**Penalty dim/prompt and eligible donor own-hand-click response only.** Read [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary), relevant approved rules/scenarios via `docs/INDEX.md`, and existing penalty/hand/input callers/tests. Preserve explicit refusal, last-card/closed-stump restrictions, deadlines, reservations until server completion, privacy and all existing rules. Route an eligible donor's deliberate own-hand click to the existing penalty response, not ordinary play; no automatic contribution or new command/rule. Use required TDD, relevant gates, independent review, documentation/commit/push, then stop.

Back/wood integration is unapproved. Keep guest auth/revision1.3 results and all privacy/replay/durability/recovery guarantees. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred; no automatic stage advancement.

## Environment

Node26.13.1/npm12.2.2. Confirmed known disposable PostgreSQL18 `penky-shell-test` was inspected before use: loopback127.0.0.1:55434, DB `penky_shell_test`, fixture credentials. All runners serial. Explicit container stop succeeded; final status **Exited(0)**. Inherited anonymous volume/tmpfs configuration means **stop does not prove erasure**. Reconfirm [disposal safety](docs/postgres.md) before another runner; no unrelated database/container was used or removed. Development stays loopback-only.
