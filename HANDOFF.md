# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / remaining R3a technical responsive/accessibility checks**, not R3b/art. Follow `AGENTS.md`, [Stage11 requirements/scope amendment](docs/stages/stage-11.md) and [completion gates](docs/stages/completion-gates.md). Load further contracts through `docs/INDEX.md` only as needed.

This bounded increment follows pushed `0e38aa6`; final commit/push result belongs in the session report. The user's pre-existing **`AGENTS.md`** language-policy edit remains unchanged and excluded. Keep `.pi/` and global configuration out of scope.

## Explicit user scope amendment

The user volunteered for human review and has Android/Chrome but no USB connection. They subsequently **deferred physical-device testing and private-LAN HTTPS support**, prohibited the proposed launcher/network infrastructure changes, and authorized continued loopback responsive/mobile-viewport/emulated-touch/accessibility work. Physical-device testing is explicitly deferred acceptance, **not a mandatory Stage11 exit blocker**. No real-device compatibility may be claimed. Desktop human usability and R3b/R6 composition/visual approvals remain pending; technical continuation is not full R2/human acceptance.

No LAN/launcher/TLS/firewall/certificate changes were implemented. Do not ask again for phone connectivity or recreate that infrastructure without a separately agreed task.

## Current bounded increment

[Compact keyboard evidence](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md) owns the new red/green regressions and qualifications:

- All36 full-size hand sources are reached in both directions using native Tab/Shift+Tab at360×800 and800×360, with visible/frontmost focus, no navigation intents and one exact deliberate Space activation.
- `src/client/style.css`: short compact HUD/table reservations prevent card clipping; hand overlay uses `overflow: clip` so native focus does not double-scroll scene offsets. Panel scroll padding keeps focused controls within the short modal viewport.
- `src/client/GamePanels.tsx`: own native cancel synchronizes selected-panel state before close/focus restoration, allowing immediate keyboard reopening. Target guard preserves nested rollback cancellation/focus. Mounted drafts/client/command paths unchanged.
- `tests/browser/game-shell.spec.ts`: short modal Chat traversal/draft/rapid-reopen coverage. Existing rollback test caught and guards the intermediate nested-cancel regression.

No gameplay, authority, protocol, persistence, dependencies, renderer, camera or final-art changes. No second command engine/custom focus trap. Provisional shell remains WIP; Variant A's proof is unaccepted/unintegrated.

## Verification and qualifications

Final affected browser gate: **43 passed** (hand/click/drag/resources/presentation, full shell, chat and rollback), one Chromium worker, actual loopback HTTPS/disposable PostgreSQL composition, with labelled projected late-game scenarios. Includes real4/8-seat dealing,2–8 bootstrap/recovery, synthetic touch, D002 and native fallback. Not all motion/bootstrap-diagnostic/browser suites and not physical Android/Chrome, AT or other engines.

Fresh `npm run check` passed format/lint/types, **572 Node tests/9 explicit DB skips**, both builds;965.68KB chunk warning remains. No dedicated destructive `test:postgres` run; full real-DB/browser gates remain at R4/R7. Independent read-only implementation and final documentation/evidence reviews found no confirmed findings; no child runners/live environment/device checks. Local-link target/diff checks and source/new-document formatting passed (anchors not validated; retained logs have trailing whitespace normalized).

Preserve earlier failures: initial short-hand clipping; remaining native UL scroll; panel focused clipping; invalid test-only native Tab-wrap expectation; rapid reopen race; first43-case run42 passed/1 nested rollback regression, corrected and clean43-case run afterward. No sleeps/retries/timeout increases/assertion weakening. The first shell command used wrong environment syntax and ran no tests. Raw logs are retained in the evidence report.

Prior [readiness evidence](docs/evidence/stage-11-shell-wip/wait-boundary/README.md) retains its64-case result and bootstrap/native-discard qualifications. The older native-discard version44 stall remains undiagnosed; no capacity claim or repeated tracing without contradictory evidence.

## Next dependency-ready step / stop boundary

Finish only remaining **R3a** checks:2/4/8 layouts, zoom/reflow and smaller/virtual-keyboard-like viewports, reachable panels/labels/targets, contrast, reduced motion and fallback where not already demonstrated. Split concrete defects into small TDD increments. Emulated viewport reduction is not a real virtual-keyboard/device check. Human desktop observations can be arranged separately; do not fabricate them or mark whole R2/R3a/Stage11 accepted.

Do not begin R3b camera/composition or final assets automatically. R3b running-game human composition review, R4 whole-shell browser/real-DB gates, art-proof/integration approval, final visual approval and Stage11 exit remain pending. Do not begin Stage11a/12.

Disposable PostgreSQL18 **`penky-shell-test` was reconfirmed, started for serial browser runners, then stopped**, not removed (loopback55434, DB `penky_shell_test`, fixture credentials/tmpfs). No task app/dev/test runner retained. Reconfirm configuration/safety through [PostgreSQL operations](docs/postgres.md) before mutating runs; do not assume tmpfs data survives restart.
