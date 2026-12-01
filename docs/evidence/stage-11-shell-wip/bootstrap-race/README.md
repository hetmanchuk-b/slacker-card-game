# R2 bootstrap failure captured — actual seat absence, initiating cause open

**Diagnostic evidence only, not a production fix, R2 closure or R3 authorization.** This continues the [failure-recorder checkpoint](../bootstrap/README.md). The new capture localizes a real non-running eight-seat bootstrap to an actual connection loss. It does not establish the initiating cause or prove that every earlier Paused failure has the same cause.

## Captured failure

The [original-prefix run](original-prefix.log) reached the eight-seat `table-play.spec.ts` setup and failed at the unchanged Running assertion before installing its projected scenario: page0's `game-paused` element was absent. The [metadata file](failure-metadata.json) was written by the existing helper **before context cleanup**, and copied outside disposable output before the next runner.

- Page0's socket3 received a Running/dealing state at head version13, with all eight seats connected. Its next retained lifecycle entry is `socket-close`; its captured UI status is `disconnected`, with no paused indicator.
- Pages1–7 remain `observing`. Their final received states and UI show Paused; head version16's authorized connection projection identifies page0's seat as the only absent seat.
- Pages6/7's fresh baselines are already Paused with that same absence. There are no recorded technical errors on the lost socket after its initial pre-match unavailable response. Normal resync closes/reopens and intermediate pause/resume states remain distinguishable in the capture.

Thus this particular failure is **not only a stale UI Paused label or a missed same-head Running installation**. A socket loss and propagated authoritative absence are observed. The data does **not** show why the socket closed: it contains no server stop reason, receipt contents, ACK timing or browser-handler timing. A receipt timeout, queued-age/bound failure, authorization failure, proxy/engine close or browser-side scheduling issue remains unproven. Do not increase limits, blame frozen clocks or change gameplay/presence on this evidence.

## Investigation boundary

Targeted source inspection reconfirmed that `GameConnection.#open` acknowledges received nonces synchronously before processing the view, and clears the view on actual disconnect; automatic reconnection is disabled. The failing test's `freeze` callback pauses selected Web Animations, not the page clock. Independent read-only investigation found no concrete fake-clock/receipt-deferral defect. Browser WebSocket drain uses a Promise microtask in the installed Engine.IO client; this alone does not prove ACK arrival at the server.

After capturing the failure, temporary **server-only** diagnostics printed allowed seat IDs and generated source callsites for first stops, then allowlisted Engine.IO close reasons and a fixed receipt-rejection marker. They never printed credentials, receipt values, payloads, raw authority, private faces or exception contents. These probes were removed completely; `src/server/transport.ts` is identical to `6d1a829`. They did not reproduce the bootstrap disconnect, so their absence of a receipt/stop marker is not evidence against those hypotheses.

No new recorder, production behavior, tests/assertions/timeouts, rules, protocol, persistence, quota, dependency or renderer change is published. TDD implementation is deferred until an initiating defect is demonstrated; the existing failing public bootstrap assertion is preserved, not weakened.

## Executed runs and qualifications

All browser runners were serial, one Chromium worker, no retries. Reconfirmed the existing task-created disposable PostgreSQL18 container `penky-shell-test`: loopback55434, DB `penky_shell_test`, fixture credentials, tmpfs. Started it, and existing browser fixtures explicitly migrated. No shared/valuable DB was used.

Commands used the Node Playwright CLI with `PENKY_TEST_DATABASE_URL` set to that disposable database; credentials are omitted here. The common prefix selector was:

```sh
node node_modules/@playwright/test/cli.js test \
  'tests/browser/table-(click|dealing|discard|drag|hand|pickup|play|presentation).spec.ts' \
  --grep-invert 'large private hands remain|WebGL initialization failure' \
  --workers=1 --max-failures=1
```

This restores the previously failing ordered prefix without the later suites; it is not a full58-case acceptance rerun. Each subsequent prefix run sought a new stop/close discriminator, not another bare Running/Paused assertion.

| Log | Actual result |
| --- | --- |
| [Seven eight-seat paths](eight-paths.log) | `table-.*.spec.ts --grep '8-seat' --workers=1 --max-failures=1`: **7 passed**. Different suites, not an isolated repeat loop; no reproduction |
| [Original ordered prefix](original-prefix.log) | **36 passed,1 failed,8 not run**, plus runner-level max-failure-stop error. Eight-seat play bootstrap lost page0's socket before fixture installation. [Failure metadata](failure-metadata.json) retained. Vite ended-socket output precedes this, but is not causally tied to the disconnect |
| [Temporary stop-site tracing](stop-site.log) | **17 passed,1 failed,27 not run**, plus stop error. A separate real native-discard test stalled at version44 awaiting a newer head; it failed after setup, not at the bootstrap assertion. No bootstrap metadata was produced. It is a new unresolved regression observation, not a diagnosed limit/legality failure and not silently fixed in this increment |
| [Temporary close-reason tracing](close-reason.log) | Same prefix with only `native play reaches a committed discard` additionally excluded: **44 passed**. Stop-site output only identifies normal server teardown; no bootstrap fault/receipt rejection was captured. Exclusion and diagnostic overhead mean this is neither a clean45-case prefix nor a full gate |

No full58-case gate, dedicated destructive `test:postgres`, human/native-device/AT/other-engine acceptance or R4/R7 closure is claimed. The new native-discard observation and inherited nonclean table gate remain unresolved. Do not treat a traced passing run as a fix.

## Final verification / review / next step

[Final `npm run check`](check.log) passed after removing all temporary probes: format/lint/types,572 Node passes/9 explicit DB skips and both builds. The965.61KB client chunk warning remains unchanged. No diagnostic-only passing run overrides the retained browser failures. Independent evidence review found **no confirmed issues** with the failure interpretation, run qualifications, privacy or bounded next step. It was read-only source/artifact inspection, without child runners, independent reproduction or committed-range verification; the final check log was still being written during review, so the parent verified its completed result centrally. This is approval of a diagnostic documentation checkpoint only, not R2 acceptance. The disposable test container is stopped, not removed; all task runners completed, no app/dev/test runner retained. An unrelated concurrent `AGENTS.md` language-policy edit is preserved outside this increment.

**Next dependency-ready action:** capture the initiating stop/close reason for the already-localized page0 socket, rather than re-investigate hand/camera/input/history or add more generic diagnostics. Use temporary allowlisted server stop-path categories and, if that path points to outbound failure, distinguish bound admission, receipt timeout/invalid echo and preparation/work failure without retaining payloads or nonces. Correlate with the existing page/socket state capture. The current probes changed timing and produced no fault-path evidence; do not repeat bare prefix/isolated passes as diagnosis. Keep the separately observed native-discard stall qualified and resolve it before R2 acceptance. Stop for approval if a confirmed fix needs significant architecture/public-contract changes. Do not advance to R3.
