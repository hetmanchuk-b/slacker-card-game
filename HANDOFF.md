# Penky — fresh-session handoff

## Objective and Git

Deliver the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

Started at clean `434dc3c`, tracking `origin/main`. Latest bounded implementation: **approved VF02 committed-table continuity during ordinary updates**; publication is recorded in Git history. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Approval and latest increment

User screenshots showed the entire card/seat layer disappearing during Updating game. Earlier canvas/false-recovery fixes did not remove that deliberate blank interval. The user explicitly **approved** retaining the last committed ordinary table for display while blocking stale input, preserving transient clearing/deadlines and clearing at rollback/resync/disconnect/uncertainty/game/branch/epoch/reset boundaries. [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) owns this narrow exception to the previous blanket graphical clearing rule.

[Committed-table evidence](docs/evidence/stage-11-shell-wip/committed-table/README.md) owns TDD logs,18 fixture-browser captures, commands, review fix and gate qualifications:

- `TableDisplay` holds one sanitized display-only table from an unpaused/no-procedure dealing/between-rounds/round baseline. Retention requires observing/assigned, same reset revision and validated adjacent same-game/branch action head. No reveal/initial notice/procedure payload/timer/peek/transfer cache. A new authoritative state replaces it; a cleared frame never returns without a baseline.
- `GameStream` still invalidates authoritative snapshots on actions; detached internal `actionHead` metadata clears on state/reset. No wire/server/rule/receipt/retry/persistence change. `GameConnectionView` uses the display only for graphical table and disabled action-row visibility. All command/native-control/feedback/disclosure authority stays live. `TablePresentation` is inert during gaps; sources disable and motion cancels/no new travel starts.
- Eight real draw/play desktop/narrow/synthetic-hidden/resync cases pass with card-pixel continuity and unchanged seat text, no extra pointer/Enter move and real resync clearing the old own-face region before its new baseline. Public adapter/stream tests cover metadata/version/route/revision/status/phase/null/transient fences.
- Independent review found **P1 reset publication reseeding old view under a fresh revision**. True red reproduced it. Reset publications now use actual stream snapshot/null; a public connection→display subscriber test checks every epoch/branch/game/rollback publication, not just final state.50 focused client tests passed; follow-up review found no remaining issues (read-only, no independent runners/provenance verification).

## Verification / remaining risks

- Initial broad browser gate: **85 passed**, before the P1 correction.
- Post-correction broad gate: **84 passed/1 timed-out of85**. Existing projected8-seat transfer timed out90s with a disconnected owner; no assertion/location or causal diagnosis was obtained. Unchanged focused follow-up **1/1 passed**; same case passed the initial85 gate. **No clean final85-case gate or universal causal fix claimed.** Preserve this qualification; R4/R7 require fresh critical gates, not this checkpoint as shell acceptance.
- Fresh `npm run check`: format/lint/types, **579 Node passes/9 explicit DB skips**, both builds passed;968.35KB chunk warning remains. First check's two test-only TS narrowing errors were fixed without assertion changes; failed evidence retained.
- No full browser/bootstrap/complete-match/successor/deployment/manual multiplayer or standalone destructive DB gate, excluded owner rollback-modal/real4/8 shell-capture cases, physical-device/AT/other-engine acceptance was run. Earlier [neutral-table](docs/evidence/stage-11-shell-wip/table-continuity/README.md) and [gap-status](docs/evidence/stage-11-shell-wip/gap-status/README.md) evidence keeps its original boundaries; ordinary graphical clearing expectations alone are superseded by the explicit amendment.

## Next approved increment / stop boundary

Publish this reviewed bounded increment and stop. Obtain a human flicker recheck; retained ordinary frames are not authority or optimistic ownership. The undiagnosed transfer timeout and whole-shell/human gates remain open.

**Next approved implementation: existing36 Variant A face SVGs only**, leaving backs/wood unchanged. Face-proof acceptance and bounded integration approval are in D014, `docs/design/variant-a/ASSET-MANIFEST.md` and `REVIEW.md`; do not regenerate artwork. Use existing authorized material seams with rendered design/privacy/failure/reset/resource TDD and focused review.

Separate queued increments: **exclude Chat from player-facing MVP**, preserving existing backend/tests/storage/privacy; **penalty dim/prompt and eligible donor's own-hand click response**, preserving refusal, last-card/closed-stump restrictions, deadlines/reservations/server completion/privacy/rules. No automatic donation/new mechanics. Do not combine these requests or start back/wood integration/deployment automatically.

Keep guest auth/revision1.3 results and all privacy/rules/replay/durability/recovery guarantees. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred. Wood/coherence/room/integrated visual acceptance and critical R4/R7/12 deployment/manual multiplayer gates remain required; no stage advances automatically.

## Environment

Node26.13.1/npm12.2.2. Reconfirmed disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, fixture-only credentials and actual image/env/ports/storage/readiness/SQL identity before serial runners. Inherited Docker volume plus `//var/lib/postgresql` tmpfs declaration persists: **stop does not prove erasure**. Explicit stop succeeded; status `Exited (0)`. Reconfirm [disposal safety](docs/postgres.md) before future runners. Development remains loopback-only.
