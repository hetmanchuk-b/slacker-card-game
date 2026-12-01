# R2 bootstrap diagnosis — failure evidence capture, not gate closure

**Bounded diagnostic checkpoint; the recurring eight-seat Paused failure is still unexplained.** No production fix, Running-assertion relaxation, timeout increase, trusted bootstrap substitution or R2/R3 acceptance. Prior [R2b failures](../r2b/README.md) remain valid qualifications.

## Findings and implementation

The UI's Resync game calls `GameConnection.connect()` / `#open()`: it drops the previous socket and opens a fresh authenticated connection/stream. The helper therefore causes seven real disconnect/reconnect cycles after first start. A transient dealing+Paused view is legitimate during these cycles. This explains temporary pauses, **not the earlier persistent failure**. Targeted independent read-only inspection found no confirmed defect in aggregate host presence or client same-head state handling; no production change is justified by current evidence.

`tests/browser/dealing-helpers.ts` now watches each page before navigation and, on setup failure, writes `bootstrap-metadata.json` through `test.info().outputPath`, attaches that file and only then closes contexts. Missing early DOM selectors do not wait for a timeout. Evidence-write failure cannot replace the original setup error or bypass context cleanup. Normal bootstrap actions, all phase/Running assertions and existing server limits are unchanged.

`tests/browser/bootstrap-diagnostics.ts` keeps at most80 selected lifecycle entries per page, correlating page-local socket ordinals and event order. It copies only public head/delivery scalars, phase type, paused and seat connection/controller metadata, sent-resync occurrence, socket close, allowlisted technical errors and start results/rejections. It never archives frames, handshake/cookie/session credentials, receipt nonces, request identity, faces/cards, private observations, procedure payloads or arbitrary nested fields. No screenshots, traces, raw authority or SQL frame capture is enabled. State metadata is the viewer-authorized wire projection, not a server-state dump.

The new diagnostic tests cover exact nested allowlisting with secret sentinels, bounded retention/socket correlation, malformed/private/receipt-frame exclusion, start rejection metadata, a deliberate early setup failure with durable capture before cleanup/original-error preservation, and real authenticated Running→Paused/absent plus socket-close capture after deliberate disconnect. That last controlled pause is **not a reproduction of the intermittent bootstrap defect**.

## Executed checks and retained qualifications

All browser runners were serial, one Chromium worker, using real HTTPS/Socket.IO and the reconfirmed task-created disposable PostgreSQL18 `penky-shell-test` (loopback55434, `penky_shell_test`, fixture credentials and tmpfs). Docker Desktop initially was unavailable; it was started, container configuration inspected and the existing test container started. Fixtures explicitly migrate. No shared/valuable database or destructive dedicated DB suite was used.

| Evidence | Actual result |
| --- | --- |
| [Initial diagnostic launch](diagnosis.log) | Syntax error in temporary instrumentation; no tests executed. Fixed before subsequent runs |
| [First command retry](diagnosis-1.log) | No tests selected due to Windows `npx`/anchored grep invocation; no pass claimed. Subsequent commands use the Node Playwright CLI directly |
| [Focused diagnostic run](diagnosis-2.log), [five repeats](diagnosis-repeat.log), [ten repeats](diagnosis-repeat-10.log) | 1+5+10 passes with temporary pre-cleanup instrumentation, no reproduction. Repetition stopped; these passes do not explain or waive the prior failure |
| [Presentation file](diagnosis-presentation.log) | 9 passed, including preceding2–7-seat cases and eight-seat case. Not the58-case combined gate |
| [Initial diagnostic-test launch](diagnostics-red.log) | Missing new module; no tests executed; not behavioral red |
| [Behavioral red](diagnostics-behavior-red.log) | 1 failed/1 passed: stub recorder returned no lifecycle metadata |
| [Initial green](diagnostics-green.log) | 4 passed before start-rejection/durability extensions |
| [Start-rejection red](rejection-red.log) | 1 failed: recorder omitted start rejection/result metadata |
| [Diagnostic + presentation batch](final-browser.log) | 14 passed (5 diagnostic/9 presentation), before the final file-backed attachment correction |
| [Durability red](durability-red.log) | 1 failed: in-memory attachment had no durable path. Replaced body-only attachment with output file + path attachment |
| [Final diagnostic green](durable-diagnostics-green.log) | 5 passed, including file-backed pre-cleanup evidence. [Retained intentional preparation-failure metadata](preparation-failure.json) is an early-failure fixture, not an eight-seat failure capture |
| [Repository check](check.log) | Format/lint/types,572 Node passes/9 explicit DB skips, both builds passed before the final diagnostic extensions. Final current-tree gate is recorded below |

Vite ECONNRESET output is retained without attributing the intermittent assertion failure to it. Expected WebGL initialization errors belong to the deliberate fallback test. The approximately965.61KB chunk warning remains; no optimization added.

## Review, final gate and boundary

[Final current-tree `npm run check`](check-final.log) passed: format/lint/types,572 Node passes/9 explicit DB skips and both builds. Focused independent implementation review found **no confirmed issues** in the allowlist, durable pre-cleanup capture, original-error preservation, tests or evidence claims. Review was read-only against the working-tree delta and retained logs; no child runners, independent reproduction or environment checks. This is diagnostic-checkpoint review, not whole-shell acceptance. The task-created test container was stopped after all serial runners; no task app/dev/test runner was retained. No whole-shell review, dedicated destructive `test:postgres`, full58-case rerun or R4/R7 gate is claimed. Human/native-device/AT/other-engine and R2/R3/R4 acceptance obligations remain unchanged.

**Next dependency-ready action:** use the existing failure recorder on the next eight-seat bootstrap reproduction; copy `test-results/.../bootstrap-metadata.json` (or its attached copy) outside disposable output **before another runner clears it**. Compare each page's latest server presence/paused state with its UI status and socket/resync lifecycle to distinguish actual absence, lost delivery and client installation. Do not substitute another sequence of successful focused repeats for diagnosis, change production behavior from an unproven hypothesis, or advance to R3. Stop for approval if a confirmed fix needs significant architecture/public-contract changes.
