# Penky — fresh-session handoff

## Objective / stop boundary

Continue the approved **playable, visually coherent multiplayer MVP**, one dependency-ready increment at a time. Latest task completed **VF07 public-card readability/stack identification**, not whole-shell acceptance. **Stop after this increment's verification/review/publication; do not start the pre-game slice in the same task.** [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [shared gates](docs/stages/completion-gates.md) and [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) own order/scope.

Final-art replacement is optional if existing assets are acceptable; readable cards, coherent styling, natural-looking wood, comfortable/intuitive interaction and immersive presentation remain required. Preserve guest auth/revision1.3 results and all authority/privacy/security/replay/persistence/recovery guarantees. Stage11a/revision1.4 changes, username/PIN, physical-device/private-LAN HTTPS and expanded certification/capacity/perfection remain post-MVP. Critical integration/browser/real-DB gates, secure deployment and real manual multiplayer acceptance remain mandatory at their checkpoints.

## Latest implementation

[Public-readability evidence](docs/evidence/stage-11-shell-wip/public-readability/README.md) owns exact commands, red/green/failure logs, durable captures and review limits. Task began at clean `1574601`.

- `src/client/table-scene.ts`: current public faces now use the local hand's72–84px width range, bounded fan and small far-side offset that clears local stump targets at320px. Shared projection keeps play/pickup/discard overlay geometry and drop anchor aligned. Camera, deck/stump sources, private hand geometry, rules/commands/state/receipts/privacy/reset/resource lifetimes unchanged.
- `TablePresentation.tsx` / CSS: the decorative “Table · bottom→top” label tracks actual public bounds just above the pile, not a fixed percentage near stumps. Ordered HTML current-table inspection remains.
- New pixel/browser regressions cover2/4/8 seats, one/three/seven public cards,1280/360/320px, label/target/status collisions, panel stability and no incidental commands. Affected pickup/discard tests observe actual public/discard pixels instead of obsolete world-width ratios. Stump endpoint test moves its existing new-card-enabled observation before measuring an initially empty hand; no assertion removed.

## Verification actually executed

- **TDD red:** original public face42×49px desktop,16×18px narrow; label below actual face. First tracer green1/1. Expanded320px tests caught stump overlap, then an eight-seat label/status collision; both fixed without shrinking cards/targets or weakening assertions. Final focused readability **3 passed**, all nine viewport/seat combinations.
- **Affected graphical browser batch:71 passed/1 failed of72 in14.8min.** Failure measured zero visible hand cards immediately after dispatch in a fixture that starts empty. After moving the existing enabled-new-card assertion before endpoint measurement, **all5 stump cases passed in1.5min**. Production behavior did not change after the broad run. **No fresh all-green72-case run is claimed.** An earlier glob-shaped selection ran only5 shell cases; retained as selection qualification, not a table-suite gate.
- **Fresh `npm run check` passed:** format/lint/types,572 Node passes/**9 explicit DB skips**, both builds.966.17KB chunk warning remains. Browser runs use real HTTPS/PostgreSQL with labelled real-game/projector boundaries. Standalone destructive `test:postgres`, full browser/bootstrap-diagnostic suite and R4/R7/12 release gates were not executed. Broad selection explicitly excludes3 owner rollback-modal and2 real4/8 dealing-capture cases.
- Focused independent implementation review: **no issues; OK with notes**. Read-only source/test/contract/capture/log review; no independent runner or committed-ancestry verification. Reviewer retained71/72→5/5 qualification and pending human acceptance. Documentation-only follow-up also found no issues, with no source re-review, runners or independent environment/provenance verification. Final targeted source/test formatting,195 local Markdown link/anchor checks and `git diff --check` passed;23 durable captures retained. No task app/test process remained after verification.

No final-art replacement, lobby/wood redesign, new dependency/protocol/persistence work or new minigame behavior. No stage exit, human visual approval, native-device/AT/other-engine/native zoom, public deployment or manual multiplayer certification.

## Remaining risks / exact next step

**VF07 remains open for human running-game confirmation. VF02 whole-screen flicker recheck is still pending**: both real wide/narrow pending-mask regressions passed again, not temporal continuity for every action. Ask for exact action/viewport/motion/panel and contradictory frames if flicker persists; do not reopen renderer/transport/bootstrap investigations without that evidence.

Next dependency-ready slice: **test-first coherent pre-game room/create/join** (VF03/VF06) using existing mounted guest identity/client and panel seams. [Triage](docs/evidence/stage-11-shell-wip/mvp-triage/README.md) already confirmed functional create/join but a4507px desktop/5108px narrow owner page full of inactive game/procedure/history controls. Do not re-investigate admission, introduce username/PIN, remount drafts/state or clip essential accessible controls. Natural-looking wood/visual coherence remains an acceptance gap, not optional polish; obtain real feedback rather than replace all art automatically.

Reuse earlier [R2 reconciliation](docs/evidence/stage-11-shell-wip/r2-acceptance.md), [readiness](docs/evidence/stage-11-shell-wip/wait-boundary/README.md), [keyboard](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md), [reflow](docs/evidence/stage-11-shell-wip/reduced-height/README.md), [action masks](docs/evidence/stage-11-shell-wip/action-masks/README.md) and [panel accessibility](docs/evidence/stage-11-shell-wip/panel-accessibility/README.md) evidence with its original qualifications. Later order remains small playability fixes → shell critical regression/human acceptance → secure basic deployment → real multiplayer match/rejoin/successor acceptance; no automatic stage advancement.

## Environment / publication

All mutating runners were serial against reconfirmed fixture-owned PostgreSQL18 **`penky-shell-test`**,127.0.0.1:55434, DB `penky_shell_test`, test-only credentials. Image/env/loopback port/mount inspected; readiness/database identity verified before runs. Inspect includes a Docker volume plus inherited `//var/lib/postgresql` tmpfs declaration: **do not assume stop erases data**. No storage change. Container is stopped at task end; no task app/test runner retained. Reconfirm [DB disposal safety](docs/postgres.md) before another runner; development stays loopback-only.

No pre-existing working-tree changes. `AGENTS.md`, `.pi/` and global configuration remain untouched. Commit/push the verified related changes/evidence and report ID/result, then stop.
