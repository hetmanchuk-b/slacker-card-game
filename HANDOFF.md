# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **MVP-06 central final dealt-card reveal is implemented, technically verified/reviewed and human visually accepted at `077679b`. Stop before final R4/R7 pending separate continuation approval.** The user withdrew the size concern after clarifying that this is a temporary reveal, not the unchanged normal public pile, and explicitly accepted it. No size/code correction is required. The user separately authorized continuation after MVP-05 acceptance. MVP-02c authentication, faces/reported flicker, MVP-03b penalties, MVP-04 placement and MVP-05 existing wood retain bounded human acceptance, not whole-shell acceptance.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11](docs/stages/stage-11.md#mvp-06--visual-reveal-of-the-final-dealt-card), [shared gates](docs/stages/completion-gates.md) and [D014](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint). Use [INDEX](docs/INDEX.md) only for additional affected contracts.

## Current verified increment

[MVP-06 evidence/captures](docs/evidence/stage-11-shell-wip/final-card-reveal/README.md) owns implementation details and failed-run qualifications. The live reveal is passed separately from disclosure-free retained table state. Existing scene projection/art/DOM-WAAPI effects show one prominent centered face with accessible text/static fallbacks. Entry requires a matching fresh draw; dismissal ends before the existing absolute cutoff. Expiry/suspension/reset/hidden/failure/unmount immediately clear transient face/work; remaining-time/no-replay and recipient hand rights remain. No new rule, lifetime, protocol/persistence format, dependency, asset source, GPU mesh/render loop or card relocation.

TDD missing-card and non-layout-resize reds were resolved. Final **90/90 table/native-D002 browser cases passed**, including real HTTPS/PostgreSQL2/4/8 complete dealing/all-participant reveals and existing gameplay/privacy/input/resource cases. **`npm run check`:591 Node passes/18 DB skips**, format/lint/types and both builds passed. Independent implementation review and changed-area follow-up found no issues; reviewers ran no tests. Human reveal visual acceptance is now approved; whole-shell acceptance remains open.

Retain earlier86/90 and89/90 gates, outdated hidden-metadata test correction, media/resize sampling corrections and test-only type failure. The rotated-play diagnostic established an identity endpoint at paused219ms; a strict matching-head paint fence now defers motion against retiring scene geometry. That scheduling interleaving is code-supported, **not directly observed in the failed log**; no universal transport fix is claimed. Post-fence19/19 and90/90 passed. Existing>500KB bundle warning remains. Node DB skips are not DB verification; standalone destructive `test:postgres`, full transport/whole-shell/R4/R7 and physical-device/other-engine gates were not rerun.

## Remaining risks and exact next step

- **Next:** wait for explicit continuation approval before final R4/R7 reconciliation/claim investigation. MVP-06 human visual acceptance is recorded in the evidence report; do not reopen accepted sizing absent concrete regression evidence.
- **Eight-seat claim disconnect remains a potential MVP blocker** requiring targeted investigation before final R4/R7. MVP-03b49/50 is not passed; this table/dealing90/90 does not resolve it. No broad transport redesign or bare rerun as diagnosis.
- After separate continuation: final R4/R7 reconciliation/current-tree critical gates/human whole-shell acceptance, including the claim investigation. Do not reopen accepted penalties/wood/faces without regression evidence. Wood/back replacement source/proof/integration gates remain intact.
- No automatic Stage11 completion, Stage11a/release, Chat restoration, account recovery, LAN/device or expanded certification work.

## Environment

This acceptance update changes documentation only;281 local file-link checks and `git diff --check` passed. Independent documentation review found no issues and ran no tests. No application/DB gates were rerun; prior environment details below were not rechecked.

Started at `e77f64d`, clean `main` tracking `origin/main`. All mutating runners used only new task-owned PostgreSQL18 `penky-mvp06-test` / `penky_mvp06_test`, loopback55439, volume `penky-mvp06-test-data`; SQL identity confirmed before serialized runners. Final process check found no task Node/Playwright process and SQL reported zero other client connections. Container stopped, volume retained; no old database/account/match reset/deletion. Reconfirm [DB safety](docs/postgres.md) before mutating runners. Archive v2 remains sole supported format.
