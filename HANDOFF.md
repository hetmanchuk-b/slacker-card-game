# Penky — fresh-session handoff

## Objective / stop boundary

**Playable, visually coherent multiplayer MVP.** The user approved the additional reductions and remaining order in [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary), but explicitly requested **only the current increment, then verification/review/handoff and stop**. This increment is bounded shell-acceptance triage, not a runtime fix or full-shell acceptance. Do not start the next slice in this task.

Existing assets may remain if acceptable; final-art replacement is not mandatory. **Readable cards, coherent styling, natural-looking wood, comfortable/intuitive card interactions and immersive game-like presentation remain required.** Optional perfection, new exhaustive campaigns and speculative optimization are deferred unless a concrete MVP blocker requires them. Keep guest auth/revision1.3 results; Stage11a/revision1.4 result changes and username/PIN remain post-MVP. Essential privacy/security/rules/replay/state/persistence/recovery guarantees, critical integration/browser gates, secure deployment and real manual multiplayer acceptance remain mandatory.

[Roadmap](IMPLEMENTATION_PLAN.md) owns approved order; [Stage11](docs/stages/stage-11.md) backlog/visual scope; [Stage12](docs/stages/stage-12.md) release versus hardening; [shared checklist](docs/stages/completion-gates.md) MVP acceptance.

## Current increment — technical triage complete, human acceptance pending

[MVP triage report/captures/logs](docs/evidence/stage-11-shell-wip/mvp-triage/README.md) owns exact repros, commands,25 durable browser images, provenance and limits. Runtime checkpoint remains **`f58ff79`**; task began at `9ed0610`, clean tree. No product source, assets, dependencies, permanent tests or behavior changed. Temporary guest-UI probe was removed, exact source retained as evidence.

**Findings / priority:**

1. **VF07 confirmed:** public table ranks/suits are tiny at narrow and desktop layouts compared with readable local cards. The table label is separated from central public faces and near local backs. Next bounded slice: test-first public-card readability/clear stack identification at existing `table-scene.ts` / `TablePresentation.tsx` / CSS seams, preserving privacy/input/motion/reset/native alternatives; no redesign.
2. **VF03/VF06 confirmed presentation gap:** create/join works, but the pre-game owner room is a4507px desktop /5108px narrow document with inactive gameplay/procedure/history controls. Follow up after readability using existing mounted client/guest identity/on-demand panels. Do not add username/PIN or clip essential controls.
3. **VF01/VF04 visual-baseline concern:** current wood shows repetitive smooth wavy bands. Natural-looking wood/coherent immersive presentation still requires running-game human feedback/acceptance, not mandatory art replacement or optional effects. No human rejection/approval was invented.

**VF02 remains open:** the two existing wide/narrow pending-play mask cases passed again. No new flicker cause was reproduced or diagnosed; this is not whole-screen temporal continuity. Ask for the user's recheck at the next available running game; if it persists collect exact action/viewport/motion/panel and contradictory frame evidence before investigating. Do not block unrelated readability work by repeating established renderer/transport/bootstrap diagnoses.

## Checks actually executed

- **7 existing Chromium cases passed in3.5min:** real4/8 UI-dealt shell/Chat captures; wide/narrow real2 pending-play masks; projected4/8 public layout/context recovery; projected35-card scroll/focus/graphics fallback. One worker, no retries.
- **2 temporary real guest create/join probes passed in5.3s**,1440×900 and360×800; independent contexts, exact own-seat confirmation and no horizontal overflow. These observe room presentation, not new security/admission certification.
- Real4/8 captures are at temporary reveal, not full ordinary matches. Public-stack/large-hand states are labelled fixtures, not persisted full-match reachability. No actual human interaction acceptance, native-device/AT/other-engine/native-zoom evidence, full browser/motion suite, full repository check, destructive standalone PostgreSQL suite, capacity campaign, public deployment or manual multiplayer playtest this increment.
- `npm run format:check`, `git diff --check`,201 local Markdown link/anchor checks and documentation/evidence-only scope/capture-count/probe-cleanup checks passed. Formatting covers source/config, not product Markdown. Focused independent review found no issues: scoped read-only diff/log/probe review, eight selected screenshots and sampled links/anchors. No independent ancestry/range, runner or environment/capture-provenance verification. Verdict applies only to this triage checkpoint, not shell/release acceptance. Existing prior evidence remains valid only within its named boundaries; no certification from screenshots or automation alone.

## Retained implementation/evidence

Stages1–10 and11.1–11.10 are scoped complete; shell, physical hand, HUD/panels, fallback, reconnect/results/successor already exist. [R2 reconciliation](docs/evidence/stage-11-shell-wip/r2-acceptance.md), [readiness](docs/evidence/stage-11-shell-wip/wait-boundary/README.md), [keyboard](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md), [reflow](docs/evidence/stage-11-shell-wip/reduced-height/README.md), [action masks](docs/evidence/stage-11-shell-wip/action-masks/README.md) and [panel accessibility](docs/evidence/stage-11-shell-wip/panel-accessibility/README.md) own scoped passes and failed-run qualifications; do not repeat those investigations without regression evidence. Latest code-slice repository check previously passed572 Node tests/9 DB skips and both builds, with965.68KB chunk warning; not freshly rerun here. Variant A proof/source/integration approval remains separate if final assets are chosen.

## Environment / publication

All mutating runners were serial against reconfirmed fixture-owned PostgreSQL18 **`penky-shell-test`**,127.0.0.1:55434, DB `penky_shell_test`, test-only credentials. Docker initially unavailable; `docker desktop status` timed out10s with no surviving task process, then `docker desktop start` succeeded. Readiness/database identity verified before migrations/runs. Inspect shows a Docker volume plus inherited `//var/lib/postgresql` tmpfs configuration; **do not assume stopping erases data**, correcting the previous handoff shorthand. No storage/mount change made. The container is stopped at task end; no task app/test runner retained. Reconfirm safety through [DB operations](docs/postgres.md) before another serial runner. Development remains loopback-only; secure public deployment remains a later essential release increment.

`AGENTS.md` changes were already committed by the user as `9ed0610`; do not modify instructions, `.pi/` or global configuration. Commit/push the verified triage documentation/evidence, report its ID/result, then stop. The approved subsequent order remains small playability fixes → shell critical regression/human acceptance → secure deployment → real multiplayer match/rejoin/successor acceptance; no automatic stage advancement.
