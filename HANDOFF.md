# Penky — fresh-session handoff

## Objective and Git state

Finish the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

Implementation checkpoint **`9c6eb41`** integrated the approved36 Variant A faces and was pushed to `origin/main`. The user subsequently confirmed **“Face/flicker accepted.”** This documentation update records only that acceptance; use live Git status/log to confirm publication. No unrelated work was present at entry. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

- Existing accepted36 SVGs are bundled as a fixed local deck and used at authorized hand/public material and drag/motion seams. No new artwork, dependencies, back/wood/camera/layout/rule/transport/persistence changes.
- Readable flat rank/suit/text fallback remains until decoding succeeds and on failure. Scene material disposal cancels late handlers; current-material identity guards stale results. One on-demand paint replaces the face, with existing sRGB textures, sharing, reset/disposal and hidden-face boundaries preserved. No hidden identity selects an image HTTP request or GPU face.
- Test-first actual-framebuffer comparison covers all36 approved faces. Failure and delayed-load-after-reset/disconnect checks pass. Original public/pickup geometry assertions remain; the pixel detector now joins aligned ivory stocks separated by SVG borders and ignores court islands.
- Final affected table browser suite: **78/78 passed** through real HTTPS/disposable PostgreSQL plus labelled projected late-game fixtures. Fresh `npm run check`: format/lint/types, **579 Node passes/9 DB skips**, both builds. Source/proof audit:3/3 passed. Independent implementation and detector follow-up reviews found no confirmed issues; reviewers ran no checks.

[Face-integration evidence](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md) owns commands,13 retained captures, initial red/fixture/type/detector failures and test-only corrections. Do not duplicate or reopen these investigations without contrary evidence. Earlier [committed-table continuity](docs/evidence/stage-11-shell-wip/committed-table/README.md) preserves eligible ordinary graphics with stale inputs/motion blocked and reset/transient safety intact.

## Verification limits / blockers

- The final78-case table selection is **not** the older85-case table/bootstrap gate or the whole browser suite. Prior committed-table85-case qualification (84 passes/1 timeout plus focused pass) remains in its evidence report.
- Human integrated-face appearance and reported flicker are accepted. Broader interaction, wood/coherence/room/whole-shell acceptance, R4/R7/12 critical browser/real-DB, deployment/recovery and real manual multiplayer gates remain incomplete. No standalone destructive DB/full-match/successor/bootstrap/whole-browser gate was newly run.
- JS chunk1068.08KB/gzip268.64KB retains the>500KB warning; approximately99.73KB over prior968.35KB checkpoint. No speculative optimization is authorized. Delayed-load test proves no resurrection after final teardown; existing suites separately cover current-face replacement/idle/disposal, hidden/reset/context recovery. No physical-device/other-engine certification.

## Exact next approved step

**Player-facing Chat exclusion only**, preserving backend/tests/storage/privacy. Read [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) and relevant existing shell/panel callers/tests before choosing the smallest implementation. Do not delete retained chat/storage/protocol capability or combine this with penalty work. Use required TDD, affected gates, independent review, documentation/commit/push, then stop.

Separate later approved increment: **penalty dim/prompt and eligible donor own-hand-click response**, preserving refusal, last-card/closed-stump restrictions, deadlines/reservations/server completion and rules. Human face/flicker acceptance is recorded; do not reopen it without concrete regression evidence. Broader interaction acceptance remains separate.

Back/wood integration is unapproved. Keep existing guest auth/revision1.3 results and all privacy/replay/durability/recovery guarantees. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred; no automatic stage advancement.

## Environment

Node26.13.1/npm12.2.2. Docker Desktop was started by CLI; the known disposable PostgreSQL18 `penky-shell-test` was inspected before use: loopback127.0.0.1:55434, DB `penky_shell_test`, fixture credentials. Serial runners only. Explicit container stop succeeded; final status **Exited(0)**. Inherited anonymous volume/tmpfs configuration means **stop does not prove erasure**. Reconfirm [disposal safety](docs/postgres.md) before another runner; no unrelated database/container was used or removed. Development stays loopback-only.
