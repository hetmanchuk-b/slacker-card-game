# Penky — fresh-session handoff

## Objective and Git

Continue **Stage11 / R2 bootstrap disconnect diagnosis**, not R3. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md).

Inherited application checkpoint **`c84ace8`** and tested failure recorder **`6d1a829`** are pushed to `origin/main`. This increment retains a real bootstrap-failure capture and qualified investigation evidence; **no application/test implementation change or R2 acceptance**. Publication result belongs in the final report. Preserve the unrelated concurrent `AGENTS.md` language-policy edit; keep `.pi/`/global configuration out of scope.

## Preserve approved work

Do not rebuild the existing fullscreen scene-first shell, physical hand/fan/scroll, mounted client/draft ownership, minimal HUD/panels, native alternatives, graphics recovery or reviewed R1/R2 input/motion/foreground corrections. Compositions are layout studies, not final graphical targets. [R2b evidence](docs/evidence/stage-11-shell-wip/r2b/README.md), [table presentation](docs/table-presentation.md) and D002 retain their contracts. No rules/backend/protocol/persistence/dependency/rendering changes here.

## Newly captured failure and checks

[Disconnect evidence](docs/evidence/stage-11-shell-wip/bootstrap-race/README.md) owns commands, safe capture, runs and limitations. [Recorder evidence](docs/evidence/stage-11-shell-wip/bootstrap/README.md) owns tested capture mechanics; do not reimplement them.

- The instrumented original-order prefix reproduced a **real eight-seat bootstrap failure in table-play**, before projected scenario installation:36 passed/1 failed/8 not run, plus max-failure-stop error. The assertion found no paused indicator on page0 rather than the earlier literal Paused symptom; common initiating cause with every earlier failure is **not proven**.
- [Pre-cleanup metadata](docs/evidence/stage-11-shell-wip/bootstrap-race/failure-metadata.json): page0's socket3 last received Running/dealing at version13 with all seats connected, then closed; UI status `disconnected`. Pages1–7 remain observing/Paused at version16, projecting only page0's seat absent. This capture is **actual connection loss and authoritative absence**, not merely a stale UI label. Why the socket closed is still unknown.
- Seven eight-seat paths passed before the captured prefix. Follow-up temporary stop-site tracing stopped at a **separate native-discard stall at version44** (17 passed/1 failed/27 not run plus stop error). It produced no bootstrap capture. A traced prefix excluding only that discard case passed44; diagnostic overhead/exclusion make this neither a clean45-case prefix nor a full gate.
- Temporary server stop/Engine.IO-close/receipt-rejection probes printed only allowlisted metadata and generated source sites; **all were removed**. `src/server/transport.ts` matches `6d1a829`. No initiating fault path was captured during tracing; do not claim receipt timeout, frozen clock, environmental cause or a fix.
- Independent read-only investigation found no concrete browser-clock/receipt-deferral defect. Application receipt acknowledgement is synchronous before view processing; the failing prepare callback pauses Web Animations, not the page clock. No raw credential/nonce/card/authority capture occurred.
- Final `npm run check` after probe removal:572 passed,9 DB skips; format/lint/types/both builds passed,965.61KB chunk warning unchanged. Focused independent evidence review: **no confirmed findings**; read-only artifact/source review, no child runners or independent reproduction. Parent verified the finished check log centrally. No dedicated destructive DB suite/full58-case rerun, whole-shell review, human acceptance or R2 closure claimed.

## Exact next step / approval boundary

Capture the **initiating stop/close path of the localized page0 socket**. Use temporary allowlisted server reason categories correlated with existing page/socket capture; if it points to outbound failure, distinguish bound admission, receipt timeout/invalid echo and preparation/work failure without payloads/nonces. Existing tracing passed or stopped elsewhere and does not establish a cause. Do not repeat bare prefix/isolated passes as diagnosis, raise limits/timeouts, weaken Running, substitute trusted bootstrap or change production behavior from hypotheses. Keep the native-discard stall qualified and resolve it before R2 acceptance. Stop for approval if a confirmed fix requires significant architecture/public-contract change.

R2 closure, R3 responsive/accessibility/composition, R4 whole-shell/browser/real-DB gates and human acceptance remain pending. Variant A proof remains unaccepted/unintegrated; no final assets or Stage11a/12. Stop after the next bounded increment.

Disposable PostgreSQL18 **`penky-shell-test` is stopped**, not removed (loopback55434, `penky_shell_test`, fixture credentials/tmpfs). Reconfirm safety/state via [PostgreSQL operations](docs/postgres.md) before serial mutating runners; fixtures migrate explicitly. No task app/dev/test runner remains; no shared/valuable DB was used. Do not assume tmpfs data survives restart.
