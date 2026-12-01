# Compact keyboard accessibility — bounded R3a continuation

**Partial technical acceptance only.** The user deferred physical mobile-device verification and private-LAN HTTPS, retained loopback responsive/emulated-touch/accessibility scope and authorized continuation. [Stage11's scope amendment](../../../stages/stage-11.md#approved-verification-scope-amendment--physical-devices-deferred) owns that decision. Physical-device testing is deferred acceptance, not a Stage11 exit blocker; no real-device compatibility is claimed. Desktop human observations, R3b composition and final visual approval remain pending. This is not full R2/R3a/shell/Stage11 acceptance.

## Observable regressions and smallest corrections

New `table-hand.spec.ts` cases seed focus once at the HUD, then use native Tab/Shift+Tab to traverse all36 current hand sources in both directions at360×800 and800×360. Each focused source must be fully in the viewport, focus-visible with an outline, outside hidden/inert/aria-hidden ancestors, and the actual frontmost center hit. Navigation sends no intents; one final Space sends the exact current opaque card/game/branch once.

- **Short landscape:** [first red](hand-red.log) passed portrait but clipped the first landscape card to about80.6% visible. Compact layout reserved152px above the field despite only360px total height. Only compact viewports up to500px tall now cap the existing scrollable HUD at96px and start the field at104px. Cards are not shrunk; no camera/renderer change.
- **Double scroll:** that layout correction exposed a [second red](hand-partial.log) at card9. [Temporary geometry observation](hand-diagnostic.log) showed native focus had scrolled the hand UL442px, leaving the scene-repositioned button at x=-410. The overlay now uses `overflow: clip`, not `hidden`: scene offsets remain the sole scroll owner. The diagnostic was removed. [Hand green](hand-green.log):2 passed.

The new `game-shell.spec.ts` short compact Chat case uses keyboard entry, forward/backward native traversal, a retained unposted draft, Escape focus return and immediate Enter reopening. No move intent occurs.

- [Panel red](panel-red.log) found a focused read button only99% visible. Panel scroll padding now reserves space below the sticky heading and at the lower edge.
- An intermediate test wrongly required Tab to wrap immediately inside the native dialog; [failed assumption](panel-native-wrap-assumption.log) retained. Native dialogs may allow browser-chrome navigation; the test now traverses backward through known controls instead of requiring a custom focus trap. This was a test correction, not a production trap feature.
- [Rapid-reopen red](panel-reopen-red.log) found that native Escape restored trigger focus before React's selected-panel state was cleared, so immediate Enter failed to reopen. The dialog's own `cancel` event now synchronizes selection before native close/focus return. [Focused green](panel-green.log):1 passed.
- The first broader run caught a **new nested rollback cancellation regression**: React's nested cancel event reached the parent panel and closed it, losing the rollback review trigger. `onCancel` now handles only `event.target === event.currentTarget`; nested rollback owns its cancellation/focus. [Focused corrected cases](panel-nested-fix.log):2 passed. The final broad run below is clean; the initial failure is not waived.

No new dependency, command/keyboard engine, client remount, gameplay/authority/privacy/persistence/transport change, LAN bind, TLS bypass, firewall or certificate setup was added. The existing native modal and command paths remain in use.

## Executed verification

All browser runs used one headless Chromium worker, no retries, the existing loopback HTTPS/Socket.IO composition and the reconfirmed disposable PostgreSQL18 `penky-shell-test` (127.0.0.1:55434, database `penky_shell_test`, test-only credentials/configured tmpfs). Fixtures explicitly migrated. No shared/valuable database was used. New late-game hand/Chat scenarios replace the game-message lane with validated engine/projector fixtures after real guest/lobby/start bootstrap; they are not UI-completed36-card matches.

Commands use `PENKY_TEST_DATABASE_URL` for that disposable database:

```sh
node node_modules/@playwright/test/cli.js test tests/browser/table-hand.spec.ts --grep 'sequential keyboard' --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/game-shell.spec.ts --grep 'short compact' --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/rollback.spec.ts tests/browser/game-shell.spec.ts --grep 'real UI rollback:|short compact' --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/table-hand.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/table-resources.spec.ts tests/browser/table-presentation.spec.ts tests/browser/game-shell.spec.ts tests/browser/chat.spec.ts tests/browser/rollback.spec.ts --workers=1 --max-failures=3
```

| Check                                                      | Actual result / qualification                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial launch attempt                                     | Used PowerShell environment syntax in bash; configuration rejected the missing database variable before any test ran. Corrected to bash syntax; not counted as a test failure/pass                                                                                                                        |
| Initial focused cases                                      | Red/partial/test-assumption failures retained above, followed by2 hand passes and1 panel pass                                                                                                                                                                                                             |
| [First43-case batch](browser-first.log)                    | **42 passed/1 failed**: nested rollback cancellation regression above, not an environment excuse or a clean batch                                                                                                                                                                                         |
| [Final43-case batch](browser-final.log)                    | **43 passed** in8.2min after target guard. Includes all hand/click/drag/resource/presentation, full game-shell, chat and rollback suites; real4/8-seat graphical dealing,2–8 presentation bootstrap/recovery, D002/rollback focus and native fallback. Not all motion/bootstrap-diagnostic/browser suites |
| [Fresh `npm run check`](check.log), without DB environment | Format/lint/server+client types, **572 Node passes/9 explicit DB skips**, both builds passed. JS chunk965.68KB warning retained; no speculative optimization                                                                                                                                              |
| Focused independent implementation review                  | **No confirmed findings.** Read-only working-tree/caller/test/evidence review; no child runners/live environment/native devices. Reviewer saw the first broader failure and task-reported focused fix; the final43-pass/check results were executed centrally afterward                                   |

A focused final documentation/evidence review also found no confirmed findings; it checked the scope amendment, retained counts/links and acceptance limits read-only, without rerunning tests or verifying devices/environment. Local-link target and source/new-document formatting checks passed; anchors were not validated. Log trailing whitespace was normalized for diff checks; diagnostic/failure contents are retained.

Deliberate WebGL-failure console errors and earlier Vite teardown resets remain in retained logs, without causal attribution. Dedicated destructive `test:postgres` was not run; real-DB suites and whole-shell gates remain due at R4/R7. The previous64-case readiness gate and historical native-discard version44 stall retain their original qualifications; this slice does not explain them or certify capacity.

## Remaining acceptance and next step

These results are **automated Chromium desktop/viewport and CDP touch verification**, not a physical Android/Chrome session, screen-reader testing, Safari/Firefox coverage or human usability/graphics approval. Existing synthetic deck/36-card taps and mixed-contact cancellation ran in the43-case gate. No actual phone gestures or native virtual keyboard were tested. Physical-device testing/private-LAN HTTPS stay explicitly deferred; loopback launcher and infrastructure are unchanged.

This closes only the confirmed compact keyboard defects. Next dependency-ready work: remaining R3a2/4/8 layout, zoom/reflow, smaller/virtual-keyboard-like viewport, panel/target/contrast/fallback checks as needed. Emulated viewport reduction is not native virtual-keyboard validation. Do not begin R3b composition/art integration or declare whole R3a/Stage11 complete. Retain desktop human review and later mandatory gates.
