# Penky — fresh-session handoff

## Objective and Git

Deliver the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

Started at clean `b1e2358`, tracking `origin/main`. Latest bounded implementation: **VF02 neutral-table continuity across action/state gaps**; publication is recorded in Git history. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Human feedback and new approvals

[D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) records the latest user review:

- Flicker persists with card interactions/every move. Card size is improved, but provisional faces do not match the intended design.
- User explicitly accepts and authorizes **integration of the existing36 Variant A face SVGs only**, leaving backs/wood unchanged. This is next, not yet implemented; do not regenerate accepted art.
- **Chat is excluded from the player-facing MVP.** Queue a separate UI-exclusion increment; existing implementation/tests/storage/privacy guarantees are not permission to delete backend capability or coverage.
- **Penalty presentation/input:** dim the background slightly, show a contribution prompt, and let eligible donors click an own-hand card to submit the existing penalty response instead of ordinary play. Separate increment; preserve refusal, last-card/closed-stump restrictions, deadlines/reservations until server completion, privacy and all rules. No automatic donation or new game mechanics.

## Latest verified increment

[Continuity evidence](docs/evidence/stage-11-shell-wip/table-continuity/README.md) owns TDD logs,13 retained captures, review finding/fix, commands and qualifications.

- Real held-state draw reproduced full table unmount between action and next state. `GameConnectionView.tsx` now retains `TablePresentation.tsx` only while observing a gap, keyed by existing reset revision. `table-scene.ts` immediately clears cards/face resources/targets; labels/hand/motion clear too. Only neutral wood/rim/background remain; no old view/hand cache, receipt delay or concealed unavailable/reset state.
- Disconnect/uncertainty/failure and assigned-null baselines still unmount; epoch/route/reset revisions replace the scene. Native fallback/paint fences/idle and `TableMotion` remain unchanged.
- **64 browser cases passed** after an earlier600s run was interrupted at60 reported passes (no surviving runner before rerun). The64-pass result predates the final hidden-frame correction.
- Independent review found P1: hidden invalidation could skip the neutral repaint on visible return. True regression red reproduced9,447 stale own-face pixels. An unchanged null view now repaints on return, still skipping hidden GPU work. **Final focused30/30 passed**, including all6 continuity cases, synthetic hidden/return, existing motion/reset/idle/resource/keyboard/fallback cases. **No final all64 rerun claimed.** Independent follow-up found no remaining issues; read-only, no independent runners/provenance/environment verification.
- Fresh `npm run check` passed format/lint/types, **572 Node passes/9 explicit DB skips**, both builds.967.03KB chunk warning remains. Test-only pixel-crop and held-action sequencing failures are retained and explained; no assertions/production credit limits were weakened.

This fixes a demonstrated renderer teardown cause, **not every possible whole-screen flash**. Cards still clear during state gaps, the unavailable warning remains, and human recheck is required. No asset, Chat or penalty implementation was combined with it. No engine/stream/protocol/persistence/security contract changes.

## Next increment / stop boundary

**Next approved, dependency-ready implementation: existing36 Variant A faces only**, after this increment's publication. Use `docs/design/variant-a/ASSET-MANIFEST.md`, `REVIEW.md` and existing texture/material/authorized-face seams; keep back/wood unchanged. Test-first rendered design/privacy/failure/reset/resource coverage and focused independent review remain required. Do not start all queued requests together.

Obtain a human flicker recheck on the continuity fix. Broader wood/coherence/room/comfortable interaction and integrated visual acceptance remain open; backs/wood integration is not approved. Critical R4/R7/12 browser/real-DB/recovery/deployment/manual multiplayer gates remain due at their checkpoints. No whole-shell/stage-exit acceptance, final physical-device/AT/other-engine certification or deployment is claimed. Reuse retained [room-shell](docs/evidence/stage-11-shell-wip/room-shell/README.md) and [R3b](docs/evidence/stage-11-shell-wip/r3b-review/README.md) evidence with their original failed-run/fixture qualifications; do not reopen completed renderer/bootstrap/hand investigations absent contrary evidence.

Keep guest auth and revision1.3 results; preserve privacy/rules/replay/durability/recovery. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred. No stage advances automatically.

## Environment

Node26.13.1/npm12.2.2. Reconfirmed disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, fixture-only credentials, actual image/env/port/storage/readiness/identity before serial browser runners. Inherited Docker volume plus `//var/lib/postgresql` tmpfs declaration persists: **stopping does not prove data erasure**. Explicit stop succeeded after verification; status `Exited (0)`. Reconfirm [disposal safety](docs/postgres.md) before any future runner. Development remains loopback-only.
