# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / remaining R3a technical acceptance**, not R3b/art/auth. Follow `AGENTS.md`, [Stage11 requirements/backlog](docs/stages/stage-11.md) and [completion gates](docs/stages/completion-gates.md). Load further contracts through `docs/INDEX.md` only as needed.

This increment follows `6537786` (user's committed AGENTS update), atop pushed `42ca479`. Startup tree was clean; final commit/push result belongs in the session report. Do not change `AGENTS.md`, `.pi/` or global configuration for this task.

## Current bounded delivery — VF02 source masks

[Pending source-mask evidence](docs/evidence/stage-11-shell-wip/action-masks/README.md) owns reproduction, failed diagnostic assumptions, strict pixel/command assertions, durable before/pending/settled images and review limits.

- Real UI-dealt pending play exposed **18 native hand/stump input surfaces at opacity0.6**, painting grey labels/masks over authorized scene cards. This is one concrete action-time visual defect, not proof of every reported whole-screen mechanism.
- `src/client/style.css` now keeps disabled, non-focus-visible scene sources transparent. Native disablement/paint fences/singleflight and generic visible HTML disabled feedback remain unchanged; keyboard focus still exposes its labelled surface. No renderer/camera/protocol/receipt-delay change.
- `tests/browser/table-feedback.spec.ts`: real two-seat UI creation/consent/start/manual dealing in wide/default-motion and narrow/reduced-motion Chromium. A transparent test proxy holds one original **outgoing play intent**, never authoritative packets/transport receipts. Pending unchanged hand/stump pixels stay identical; canvas node/bounds and disabled guards remain; releasing the same frame once commits ownership/public face, then native keyboard focus works. No late-game fixture in these two cases.

**VF02 stays open for the user's broader visual recheck.** Agent-inspected captures verify mask removal, not whole-screen continuity under every action, human graphics acceptance or real-device compatibility. Other VF01–VF07 items stay open. Small public cards, final art, coherent pre-game/onboarding UI and identity are not implemented here.

## Verification and qualifications

**41 affected browser cases passed** in6.6min: all hand/click/drag/resources/presentation/play, five shell safety cases and the two new cases. Real/projected boundaries retained. Explicit exclusions: three owner rollback-modal and two real4/8 dealing visual cases; full browser/other motion/bootstrap-diagnostic suites not rerun.

Fresh `npm run check` passed format/lint/types, **572 Node passes/9 explicit DB skips**, both builds;965.68KB chunk warning remains. No dedicated destructive `test:postgres`; R4/R7 whole-shell/real-DB gates remain due. Focused independent read-only implementation review found no confirmed issues, no child runners/live browser/DB/device or committed-range verification. Final independent documentation/log/link/static-image review also found no issues; no child execution, source re-review, capture-provenance or whole-screen continuity verification. Local-link targets (169; anchors not validated), source/new-document formatting, diff and seven open backlog status checks passed.

Keep failed-run qualifications: initial server-ack hold was an invalid probe (withheld transport receipt, failed public-table wait/uncertain baseline), replaced by outgoing-intent hold without production changes. Original CSS red showed opacity0.6; first green1 passed. An overly broad scene-pixel check failed2 cases because normal pending feedback text overlaps its narrow crop; final unchanged card-crop equality remains strict. Final focused2 and broader41 pass. No feedback hidden, sleeps/retries, inflated production timeouts or fabricated authority.

Prior [reduced-height evidence](docs/evidence/stage-11-shell-wip/reduced-height/README.md), [compact keyboard](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md) and [readiness evidence](docs/evidence/stage-11-shell-wip/wait-boundary/README.md) retain all historical failures/limits. Older native-discard version44 stall remains undiagnosed; this CSS fix is not a transport/capacity diagnosis.

## Next dependency-ready step / preserved gates

**Continue remaining R3a geometry/readability/zoom/reflow/contrast/fallback checks** with small observable increments; arrange the user's VF02 visual recheck separately. If flicker remains, request exact action/viewport and fresh frame evidence before another bounded investigation; do not repeat this established CSS diagnosis or redesign renderer/transport without contradictory evidence.

All seven [visual backlog items](docs/stages/stage-11.md#visual-feedback-backlog--open-until-implemented-and-visually-verified) remain tracked. Username/PIN (VF05) needs separate identity/credential/rate-limit/recovery/seat-migration/API/persistence decisions before affected implementation; names never become authority. It does not block independent presentation work. Do not silently start art, camera, onboarding/auth or significant architecture work.

Physical-device testing/private-LAN HTTPS remain explicitly deferred, not Stage11 exit blockers. Loopback only; emulation is not native zoom/virtual-keyboard/device verification. Desktop human, R3b/R6 composition/visual, Variant A proof/source/integration and R4/R7 whole-shell/real-DB gates remain pending. No full R2/R3a/Stage11 acceptance; no Stage11a/12 advancement.

Disposable PostgreSQL18 **`penky-shell-test` was reconfirmed, started for serial runners, then stopped**, not removed (127.0.0.1:55434, DB `penky_shell_test`, fixture credentials/tmpfs). No task app/dev/test runner retained. Reconfirm safety/configuration through [PostgreSQL operations](docs/postgres.md) before mutating runs; do not assume tmpfs data survives restart.
