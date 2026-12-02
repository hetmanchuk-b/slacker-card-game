# Penky — fresh-session handoff

## Objective and Git state

Finish the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

**Implementation checkpoint `dcc1a55` is committed and pushed to `origin/main`.** `main` tracks that upstream; HEAD/upstream were equal and the working tree was clean before this documentation refresh. No unfinished implementation or uncommitted work needs settling. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

Latest increment: **VF02 committed-table continuity during ordinary updates**. User screenshots demonstrated disappearing cards/seats; the user explicitly approved display-only retention rather than blanket graphical clearing. [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) owns that narrow amendment.

- `TableDisplay` preserves one sanitized, unpaused/no-procedure dealing/between-rounds/round frame only during a verified adjacent same-route action under the same reset revision. It contains no transient reveal/notice/procedure payload/timer/peek/transfer cache.
- Authoritative stream snapshots still clear on actions. Live state alone controls commands, native panels, disclosures and timers. During retained gaps, the table is inert, inputs disable and motion cancels. Reset/route/epoch changes, rollback/resync, disconnect/uncertainty, unsafe sources and assigned-null state clear retention; a fresh baseline is required to restore it.
- Eight real desktop/narrow/hidden/resync draw/play cases passed: card-pixel continuity, unchanged seat text, no extra pointer/Enter command and real resync clearing the old hand before its replacement baseline. Hidden events/viewports are emulation, not physical-device certification.
- Independent review’s P1 reset-publication reseeding bug was reproduced and fixed. Every epoch/branch/game/rollback publication is covered;50 focused client tests passed. Follow-up found no remaining issues, within read-only source/log limits.

[Committed-table evidence](docs/evidence/stage-11-shell-wip/committed-table/README.md) owns commands,18 captures, failed runs and review fixes. Do not duplicate or reopen those investigations without contrary evidence.

## Verification limits / blockers

- Initial broad browser run: **85 passed before the P1 fix**. Post-fix: **84 passed/1 timed-out of85**; existing projected8-seat transfer exceeded90s with a disconnected owner. Its unchanged focused follow-up passed1/1. Cause remains undiagnosed; **no clean final85-case gate is claimed**.
- Fresh `npm run check` passed format/lint/types, **579 Node passes/9 DB skips**, both builds.968.35KB chunk warning remains. Failed test-typing run and qualifications remain in the evidence report.
- Human flicker/whole-shell acceptance remains pending. R4/R7/12 critical browser/real-PostgreSQL, deployment/recovery and real manual multiplayer gates are not complete. No whole-browser/bootstrap/full-match/successor or standalone destructive DB gate was run for this increment.

## Exact next approved step

**Implement only the existing36 Variant A face SVGs**, leaving backs/wood unchanged. Read [asset manifest](docs/design/variant-a/ASSET-MANIFEST.md), [accepted face proof](docs/design/variant-a/REVIEW.md) and relevant existing material/texture callers/tests. Do not regenerate approved artwork. Use test-first rendered-design/privacy/failure/reset/resource checks, focused independent review, applicable gates, then update checkpoint/commit/push and stop. Obtain a human flicker recheck alongside this work; do not claim it already passed.

Separate queued increments: player-facing **Chat exclusion**, preserving backend/tests/storage/privacy; **penalty dim/prompt and eligible donor hand-click response**, preserving refusal, last-card/closed-stump restrictions, deadlines/reservations/server completion and rules. Do not combine requests.

Retain guest auth/revision1.3 results and all privacy/replay/durability/recovery guarantees. Wood/coherence/room/integrated visual acceptance remains required. Back/wood integration is unapproved. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred; no automatic stage advancement.

## Environment

Last verification used Node26.13.1/npm12.2.2 and disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, serial runners. Explicit stop succeeded; last observed status `Exited (0)`, not rechecked for this documentation refresh. Inherited Docker volume/tmpfs configuration means **stop does not prove erasure**. Reconfirm [disposal safety](docs/postgres.md) before another runner. No task app/Playwright process remained at the implementation checkpoint. Development stays loopback-only.
