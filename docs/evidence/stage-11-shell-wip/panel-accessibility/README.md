# Active-panel contrast and enlarged-text access — bounded R3a

**Partial accessibility evidence, not R3a/visual/stage acceptance.** [VF04](../../../stages/stage-11.md#visual-feedback-backlog--open-until-implemented-and-visually-verified) remains open for broader outside-scene UI refinement. All seven visual backlog items remain open; VF02 still needs its separate user recheck. No camera/art/auth/onboarding, game/transport/persistence or LAN/device changes.

## Confirmed defect / smallest correction

Actual agreement error text in dark game panels inherited the light pre-game page's dark-red `#9f3134`. Both1280px and360px [red cases](contrast-red.log) measured **2.2099:1**, below the4.5:1 normal-text requirement. Before captures: [wide](error-1280-red.png), [narrow](error-360-red.png).

`src/client/style.css` now scopes `.error` inside an active game shell to the existing approved warm off-white `#fffcf3`. The light pre-game error styling, explicit message, alert role and font-weight emphasis remain unchanged. No new palette/framework or color-only error meaning.

New `tests/browser/shell-accessibility.spec.ts` uses real two-guest create/join/consent/start and selects the **publicly identified initial recipient**. Only the lobby-state HTTP read is replaced with an explicit503 failure, without fabricated game authority or mutation responses. It measures computed error/quiet/link contrast against the actual opaque panel using the standard sRGB luminance formula. Guards require transparent, non-composited ancestors and an opaque, gradient-free panel; this is not a general canvas/gradient/alpha audit.

The same two cases emulate **200% root text size** at1280×900 and360×800, not native browser zoom, OS text settings or real-device behavior. Native keyboard checks cover visible HUD Chat access, Close→Chat input/buttons, actual32px input text, outline styling, viewport reachability, input center and button upper/center/lower hit points, no document horizontal overflow, close/focus return and retained unposted draft. Wide nonmodal panels retain their explicit Close action; narrow modal Escape remains native.

## Test assumptions corrected, not production focus changes

- [First correction run](first-correction.log): wide passed; narrow failed expecting Chat input immediately after Close. Adding an [explicit closed-panel barrier](closed-barrier-only.log) did not solve that assumption. A bounded three-case [failure probe](native-scroll-probe.log) had2 failures/1 pass and identified an active DIV, with the page focused and modal still open.
- [Captured native scroll stop](native-scroll-stop.png): the initial recipient's enlarged feedback overflows, so Chromium legitimately adds a focusable scroll region before the Chat input. The test now selects that publicly known recipient rather than depending on the shuffled seat, verifies the native stop/ArrowDown scroll when reached, then Tabs to the input. No forced refocus, hidden feedback or custom tab order. Temporary diagnostic code was removed.
- [Wide-feedback helper assumption](wide-feedback-assumption.log):1 pass/1 timed-out case. Wide mode keeps feedback **outside** the panel, so evaluating a nonexistent panel feedback node waited until the existing30s test bound. The final test checks presence before examining this optional stop; no timeout was raised. The failed runner finished cleanup before another run.
- [Focused green](focused-green.log):2 passed. [Stronger hit-point checks](occlusion-focused.log):2 passed before the final combined gate. No sleeps or retry configuration; the bounded diagnostic repetition above was not counted as a clean verification pass.

## Executed gates / limits

Serial one-worker headless Chromium runs used the reconfirmed disposable PostgreSQL18 `penky-shell-test` (127.0.0.1:55434, DB `penky_shell_test`, fixture credentials/configured tmpfs) and existing loopback HTTPS/Socket.IO composition. Browser fixtures explicitly migrated. No shared/valuable database was used. New cases have real game bootstrap plus the labelled HTTP503 fixture; inherited suites retain their own real-versus-projected/trusted-fixture distinctions.

With `PENKY_TEST_DATABASE_URL` set only for the disposable DB:

```sh
node node_modules/@playwright/test/cli.js test tests/browser/shell-accessibility.spec.ts --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/lobby-agreements.spec.ts --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/shell-accessibility.spec.ts tests/browser/lobby-agreements.spec.ts tests/browser/chat.spec.ts tests/browser/game-shell.spec.ts tests/browser/table-hand.spec.ts --grep-invert 'owner rollback modal|real [48]-seat dealing' --workers=1 --max-failures=2
```

| Gate                                                                                       | Actual result / qualification                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Initial selected batch](browser-first.log) / [agreements focused](agreements-focused.log) | 19 passed, but an incorrect `agreements.spec.ts` path matched no agreements cases; corrected real `lobby-agreements.spec.ts` separately passed11. Not claimed as one30-case batch                                                                                                                           |
| [Final affected batch](browser-final.log)                                                  | **30 passed** in1.7min after the correct path and stronger focus hit-point assertions. All lobby-agreements/chat/hand/new accessibility cases plus five shell safety cases. Explicit exclusions: three owner rollback-modal and two real4/8 dealing visual cases. Full browser/motion/VF02 suites not rerun |
| [Fresh `npm run check`](check.log), without DB environment                                 | Format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed;965.68KB chunk warning remains. No dedicated destructive `test:postgres`; R4/R7 gates remain due                                                                                                                             |
| Focused independent implementation review                                                  | No confirmed issues. Read-only CSS/test/caller/contract review, no runners/live browser/DB or independently verified committed ancestry. Central final gates above followed that review; final test additions strengthen focused-control hit-point checks                                                   |

Final independent static diff/document/log/image review also found no confirmed issues in strengthened hit-point assertions, evidence, links or acceptance boundaries; no execution, independent capture-provenance verification or full accessibility/device assessment. Local-link targets (174; anchors not validated), targeted source/new-document formatting, diff checks and seven open backlog statuses passed.

Vite ended-socket teardown output is retained without causal attribution. Log trailing whitespace is normalized for diff checks; diagnostic/failure contents remain. Container stopped after runs; no task app/test runner remains. Prior failed bootstrap/native-discard/flicker probes keep their original qualifications; no repeated diagnosis here.

## Durable visual evidence / next boundary

Final affected-gate screenshots were copied outside disposable test output and agent-inspected:

- Corrected error text: [1280px](error-1280.png), [360px](error-360.png).
- Enlarged text with the final focused Chat button: [1280px](text-200-1280.png), [360px](text-200-360.png).

They show provisional styling and internal panel scrolling, not all controls simultaneously visible, final composition, whole-table readability or a full contrast/occlusion audit. No human, Forced Colors, screen-reader, other-engine, native zoom/OS scaling/virtual-keyboard or physical-device pass is claimed. Physical-device/private-LAN work stays deferred. Continue the remaining R3a2/4/8 geometry/readability/zoom/reflow/fallback matrix; retain VF02 user recheck and all later human/full-shell/real-DB/art gates. Do not start R3b or auth/onboarding/art automatically.
