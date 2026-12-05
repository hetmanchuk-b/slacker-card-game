# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **MVP-04 public-card placement/readability is human visually accepted. MVP-05 existing wood treatment is technically verified/reviewed and human visually accepted at `e859dcd`. Stop before MVP-06 pending separate continuation approval.** The user replied “Looks good for me” after the05 desktop/narrow real-play captures were presented. This accepts05 only, not the whole shell or06 continuation.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md) and [D014 approvals](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint). Use [INDEX](docs/INDEX.md) for additional contracts only as needed.

## Current verified increment

[MVP-05 implementation/evidence/captures](docs/evidence/stage-11-shell-wip/wood-treatment/README.md) owns details: quieter existing procedural grain, wood-only upper-left honey-oak finish, matte rim/depth and softer shared contact shadows. No new asset/source/dependency/resource, camera, card/back art, input/motion geometry, authority, replay or persistence change. Existing-treatment cosmetic tuning is permitted; old wood/back proof acceptance and replacement source/license/proof/integration gates remain intact. Do not reopen completed sourcing/transport investigations without evidence.

TDD framebuffer red→green; **80/80 table-browser cases passed**, including real HTTPS/PostgreSQL gameplay and explicitly projected late-game2/4/8 checks. **`npm run check`:591 Node passes/18 DB skips**, formatting/lint/types and both builds passed. Independent implementation review found no issues; reviewer ran no tests. An earlier documentation-review finding (unnecessary stop for old wood proof) was resolved by keeping the authorized existing-treatment path. DB skips are not DB verification; standalone destructive `test:postgres`, full transport/whole-shell/final R4/R7 and physical-device gates were not rerun for this presentation-only scope. Existing>500KB bundle warning remains. Prior native-discard timeouts, animation-readiness correction and socket diagnostics retain their qualifications; later table passes are not universal fixes.

## Remaining requirements and risks

- **MVP-05 human wood visual acceptance is approved** for the existing treatment. Retain projected/real-play captures and technical qualifications; this does not approve replacement artwork or whole-shell acceptance.
- **Eight-seat claim disconnect:** potential MVP blocker requiring targeted investigation before final R4/R7. MVP-03b49/50 is not passed; table-only80/80 does not resolve it. No broad transport redesign or bare rerun as diagnosis.
- Corrected MVP-02c authentication, faces/reported flicker, MVP-03b penalties and MVP-04 retain bounded human acceptance; do not reopen absent regression evidence.
- After05 human acceptance/continuation: MVP-06 central final-card reveal preserving D002, then final R4/R7 current-tree and human whole-shell acceptance. No automatic Stage11a/release, Chat restoration, account recovery, LAN/device or expanded certification work.

## Environment and exact next step

At this acceptance update, `main` tracked `origin/main` at `e859dcd` with a clean tree. Only05 acceptance/checkpoint documentation changes; `git diff --check` and173 local file-link checks passed. Independent documentation review found no issues and ran no tests; no implementation gates were rerun. Prior verification/environment details below were not rechecked for this documentation-only update. A new task-owned PostgreSQL18 `penky-mvp05-test` / `penky_mvp05_test` used loopback55438 and volume `penky-mvp05-test-data`; SQL identity confirmed before serialized runners. Final process check found no task Node/Playwright writer and SQL reported zero other client connections. The container is stopped (`Exited(0)`), volume retained. No old match/account/database was reset/deleted. Reconfirm [DB safety](docs/postgres.md) before mutating runners. Archive v2 is sole supported format.

**Next:** wait for explicit continuation approval before the separate MVP-06 final-card reveal increment. MVP-05 human visual acceptance is recorded; no further wood work is required absent concrete regression evidence. Do not mark Stage11 complete.
