# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / bounded R3a stabilization**, not R3b/art/auth. Follow `AGENTS.md`, [Stage11 requirements/backlog](docs/stages/stage-11.md) and [completion gates](docs/stages/completion-gates.md). Load further contracts through `docs/INDEX.md` only as needed.

This increment follows pushed `1432ce7`; final commit/push result belongs in the session report. The user's pre-existing **`AGENTS.md`** language-policy edit remains unchanged/excluded. Keep `.pi/` and global configuration out of scope.

## User feedback / preserved boundaries

The [concise Stage11 backlog VF01–VF07](docs/stages/stage-11.md#visual-feedback-backlog--open-until-implemented-and-visually-verified) records card-design mismatch, after-action whole-screen flicker, coherent single-screen experience including pre-game, outside-scene UI refinement, username/PIN with names in chat/table, easier lobby creation/join and tiny public-card values. **All remain open until implemented and visually verified.** User feedback is not a formal passed keyboard/visual acceptance session.

VF02 belongs to current R3a stabilization/R4 regression closure; VF01/VF07 to upcoming art/readability/composition packets; VF03/VF06 to a bounded pre-game/onboarding polish slice; VF04 splits accessibility from visual treatment. **VF05 is an architectural identity request**, not visual polish: agree credential/name/PIN/recovery/rate-limit/seat-migration and public DTO/persistence scope before implementation. Do not silently replace guest-cookie authority or invent PIN semantics. It does not invalidate the current responsive seam or authorize affected backend changes.

Physical-device testing and private-LAN HTTPS remain explicitly deferred by the user's prior amendment, not Stage11 exit blockers. Use existing loopback setup only; no real-device compatibility claim. Desktop human usability, R3b/R6 composition/visual approval, Variant A proof/source/integration gates remain pending.

## Current bounded delivery

[Reduced-height/reflow evidence](docs/evidence/stage-11-shell-wip/reduced-height/README.md) owns red/green runs, screenshots, exact commands and limits:

- `tests/browser/table-hand.spec.ts` extends native sequential Room→all HUD controls→all36 hand sources forward/backward to360×320 and320×640, alongside360×800/800×360. No navigation intent; one exact deliberate Space activation. Captures copied outside disposable test output and agent-inspected.
- `src/client/style.css` uses a64–96px dynamic compact HUD cap with table/feedback8px below it, preserving full-size hand access at320px height. HUD scroll padding prevents native focused controls being fractionally clipped. Existing hand scene-owned scroll, command paths, camera and renderer unchanged.
- No flicker/art/onboarding/auth/lobby/public-card-size implementation or visual backlog closure. At short heights the full-size hand dominates the field and labels overlap background composition; full seat-ring/readability acceptance remains pending. This is viewport/reflow emulation, not real browser zoom or native virtual-keyboard/device verification.

Earlier [compact keyboard evidence](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md) owns hand-overlay double-scroll and native panel Escape/reopen/nested rollback fixes; do not repeat those investigations absent regression evidence.

## Verification / limits

**32 affected Chromium browser cases passed**, one worker, real loopback HTTPS/disposable PostgreSQL bootstrap plus labelled projected scenarios. Includes all hand/click/drag/resources/presentation and five shell safety cases,2–8 bootstrap/recovery, synthetic touch and native fallback. The runner explicitly excluded three owner rollback modal and two real4/8 dealing visual cases; they passed at the previous checkpoint, not newly claimed here. No full browser/motion-suite pass.

Fresh `npm run check` passed format/lint/types, **572 Node passes/9 explicit DB skips**, both builds;965.68KB chunk warning retained. No dedicated destructive `test:postgres`; R4/R7 gates remain due. Focused independent read-only implementation/backlog review found no confirmed issues; no child runners/live DB/browser/device or committed-range verification. Final independent documentation/log/static-screenshot review also found no issues; it did not independently verify screenshot provenance or execute runners. Link-target (154; anchors not validated), diff, targeted formatting, seven open backlog rows and four screenshot-dimension checks passed; details belong to the evidence report.

Preserve failed-run qualifications: new360×320 first-card clipping (93.66% visible), first hand green followed by strengthened HUD Room clipping (99.68% visible), then corrected4-case and32-case passes. No retries, sleeps, timeout increase or weaker full-visibility assertion. Vite teardown ended-socket output is retained, not used to explain failures. Earlier bootstrap/native-discard evidence/failed calibrations remain qualified; older native-discard version44 stall is undiagnosed.

## Exact next dependency-ready step

**Reproduce/capture VF02 after-action whole-screen flicker** in a bounded R3a stabilization increment using current browser/frame evidence. Do not presume renderer/transport cause or equate intended motion/input fences with flicker. Do not delay authoritative receipts, mask resets or rebuild foundations without a confirmed cause. Add an observable regression and the smallest fix only after reproduction; seek approval if the required change is architectural. Preserve every backlog item until actual implementation/visual verification.

Then finish remaining R3a2/4/8 geometry/readability, zoom/reflow/contrast and fallback checks. Do not start R3b composition, final assets, auth or onboarding redesign automatically. Human/full-shell browser/real-DB acceptance, R5/R6 approvals and Stage11 exit remain pending; no Stage11a/12 advancement.

Disposable PostgreSQL18 **`penky-shell-test` was reconfirmed, started for serial runners, then stopped**, not removed (127.0.0.1:55434, DB `penky_shell_test`, fixture credentials/tmpfs). No task app/dev/test runner retained. Earlier manual app PID20444 and its database were stopped on user request; do not assume any manual session is running. Reconfirm safety/configuration via [PostgreSQL operations](docs/postgres.md) before mutating runners; do not assume tmpfs survives restart.
