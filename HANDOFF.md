# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / remaining R3a technical acceptance**, not R3b/art/auth. Follow `AGENTS.md`, [Stage11 requirements/backlog](docs/stages/stage-11.md), [shared completion gates](docs/stages/completion-gates.md) and progressive routing through [docs/INDEX.md](docs/INDEX.md).

**Implementation checkpoint `f58ff79` is committed and pushed to `origin/main`.** `main` tracks that upstream and was synchronized before this handoff refresh. The working tree had no pre-existing uncommitted changes. Keep `AGENTS.md`, `.pi/` and global configuration out of scope.

## Verified progress

Latest increment: **active-panel error contrast and enlarged-text keyboard access**. Agreement errors inherited dark red on dark panels, measuring2.2099:1. `src/client/style.css` now uses the approved warm off-white for active-shell `.error`; pre-game styling and explicit error messages remain unchanged.

`tests/browser/shell-accessibility.spec.ts` verifies selected opaque HTML text contrast≥4.5, wide/narrow200% root-text keyboard access, native overflowing-feedback scrolling, focus/hit points, close/return and retained unposted drafts. It uses real two-seat bootstrap with a labelled HTTP503 read-failure fixture, not fabricated game authority. Root-text emulation is **not native browser zoom, OS scaling or physical-device verification**.

[Panel accessibility evidence](docs/evidence/stage-11-shell-wip/panel-accessibility/README.md) owns exact commands, captures, failed assumptions and review limits:

- **30 affected Chromium browser cases passed**, including agreements/chat/hand and five shell safety cases. Three owner rollback-modal and two real4/8 dealing visual cases were explicitly excluded; no complete browser/motion-suite pass.
- Fresh `npm run check` passed format/lint/types, **572 Node passes/9 explicit DB skips**, both builds. The965.68KB chunk warning remains. Dedicated destructive `test:postgres` was not run.
- Independent implementation and final evidence reviews found no confirmed issues; static/read-only, without independent execution or capture-provenance verification. Preserve all failed-run qualifications in the report; do not repeat those diagnoses.

## Remaining requirements and approval boundaries

Preserve [approved presentation/P1–P6](docs/table-presentation.md), [D002 disclosures](docs/open-decisions.md#d002--transient-disclosure-presentation), viewer privacy, immediate authoritative receipts, input/reset fences and mounted client/draft ownership.

All seven visual backlog items remain **open**. [VF02 source-mask evidence](docs/evidence/stage-11-shell-wip/action-masks/README.md) verifies one corrected flicker cause; the broader whole-screen report still needs the user's recheck. Reinvestigate only with exact action/viewport and contradictory frame evidence. VF04's broader outside-scene refinement is not accepted.

Physical-device testing/private-LAN HTTPS are explicitly **deferred, not exit blockers**, under the Stage11 amendment. Keep loopback only. Remaining R3a geometry/readability/zoom/reflow/contrast/fallback coverage, desktop human observations, R3b/R6 visual approval, Variant A proof/integration approval and R4/R7 whole-shell/real-DB gates remain pending. No full R2/R3a/Stage11 acceptance or Stage11a/12 advancement.

Username/PIN needs separate identity, credential/PIN protection, recovery, seat-migration, API and persistence decisions before implementation. This blocks affected identity work, not independent R3a verification. No automatic onboarding, camera, renderer or final-art redesign.

## Exact next step / environment

Inspect `tests/browser/table-presentation.spec.ts` and retained [reduced-height captures/limits](docs/evidence/stage-11-shell-wip/reduced-height/README.md) against R3a's2/4/8-seat geometry/readability requirements. Identify **one missing observable geometry/occlusion or native-fallback check**, avoiding already-covered hand traversal/panel/flicker cases; add it and fix only a confirmed regression with TDD. Seek approval if it requires architectural or separately gated composition changes. Stop after that bounded increment.

Disposable PostgreSQL18 **`penky-shell-test` is stopped**, not removed (127.0.0.1:55434, DB `penky_shell_test`, fixture credentials/tmpfs). No task app/test runner was retained. Reconfirm safety through [PostgreSQL operations](docs/postgres.md) before serial mutating runs; do not assume tmpfs survives restart.
