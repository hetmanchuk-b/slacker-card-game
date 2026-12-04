# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **MVP-04 public-card placement/readability is technically verified/reviewed; human visual acceptance is pending. Stop before MVP-05.** This handoff refresh authorizes documentation only, not another implementation increment.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11 requirements](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md) and [D014 approvals](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint). Use [INDEX](docs/INDEX.md) for additional contracts, not recursive document loading.

## Git state and preserved work

At refresh start, `main` and `origin/main` matched **`f99a7eb`**, with a clean working tree. That commit contains the MVP-04 implementation, tests, contracts and evidence. **`d0466cc`** records MVP-03b human acceptance. No unfinished implementation or unrelated `.pi/` changes were present. This refresh changes only `HANDOFF.md`; roadmap/stage status is already current.

## Verified progress

Existing Stage11 foundations, automatic entry, stable name/PIN identity and the60000ms penalty timer remain implemented. Corrected MVP-02c authentication, face appearance/reported flicker and **MVP-03b penalty visual/usability** have bounded human acceptance, not whole-shell acceptance. Do not reopen accepted penalties without regression evidence.

MVP-04 derives bounded offsets/rotations from public index/count and viewport-derived scale only. It targets78–90px public faces with a world-zone cap and shares placement across meshes, rotated label bounds, motion and drop geometry. Own-hand sizing, camera/assets, authority, privacy, replay and persistence are unchanged. [Implementation/evidence/captures](docs/evidence/stage-11-shell-wip/public-placement/README.md) owns details and qualifications.

Last implementation checks: **`npm run check`:591 Node passes/18 DB skips**, format/lint/types and both builds; corrected **79/79 table-browser cases**; real-play capture follow-up **1/1**. Coverage includes real HTTPS/PostgreSQL flows and explicitly projected2/4/8-seat scenarios. Independent review and changed-area follow-up found no issues; reviewers ran no tests. DB skips are not DB verification. Existing>500KB bundle warning remains. No implementation checks were repeated for this documentation refresh.

## Blockers and remaining requirements

- **Eight-seat claim disconnect:** potential MVP blocker requiring targeted investigation before final R4/R7 acceptance. The [MVP-03b49/50 browser gate](docs/evidence/stage-11-shell-wip/penalty-centered/README.md) is **not passed**; the table-only79/79 result does not resolve it. No broad transport redesign or bare successful reruns as a substitute for diagnosis.
- **MVP-04 human visual acceptance** remains open. Preserve the evidence report's earlier failed-run qualifications, undiagnosed native-discard timeouts and animation-readiness test correction; later passes are not universal fixes.
- Remaining order: MVP-05 wood, MVP-06 central final-card reveal preserving D002, then final R4/R7 current-tree/human acceptance with the claim blocker investigated. Wood source/proof/integration gates still apply. No automatic Stage11a/release, Chat restoration, account recovery, LAN/device or expanded certification work.

## Environment and exact next step

Last verified environment: task-owned PostgreSQL18 `penky-mvp04-test` / `penky_mvp04_test`, loopback55437, stopped (`Exited(0)`), volume retained; no task writer remained. Not rechecked for this refresh. Reconfirm [DB safety](docs/postgres.md) before mutating runners; serialize workloads. Archive v2 remains sole supported format; no destructive old-match/account/database reset without approval.

**Next:** present the retained MVP-04 desktop/narrow/large-hand and real-play captures for human visual review. Address concrete feedback if supplied; otherwise wait for explicit acceptance/continuation authorization before MVP-05. Do not mark Stage11 complete.
