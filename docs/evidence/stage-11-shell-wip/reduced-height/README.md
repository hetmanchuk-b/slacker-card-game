# Reduced-height and narrow reflow — bounded R3a continuation

**Partial technical evidence, not visual acceptance.** The [Stage11 visual backlog](../../../stages/stage-11.md#visual-feedback-backlog--open-until-implemented-and-visually-verified) preserves all seven user reports/requests as open items. No card artwork, action-flicker, whole pre-game shell, outside-UI redesign, authentication, lobby UX or public-card sizing item is closed by this increment. Username/PIN identity requires a separate architectural/contract decision; it does not invalidate this existing responsive seam.

## Small complete correction / TDD

Extended the existing `table-hand.spec.ts` native sequential traversal to **360×320** (reduced-height/virtual-keyboard-like viewport) and **320×640** (narrow reflow). This is **not actual browser zoom, a native virtual keyboard or a physical mobile device**. Tests now seed focus once at Room, Tab through every HUD control, then traverse all36 full-size authorized hand sources forward/backward, with fully visible/frontmost focus and no navigation intents. One Space activation still asserts the exact opaque game/branch/card intent once.

- [Initial red](hand-red.log):320×640 passed;360×320 clipped the first full-size card to93.66% visible because the compact HUD still reserved96px regardless of the remaining height.
- CSS now derives the compact HUD cap as `clamp(64px, calc(100dvh - 264px), 96px)` and positions table/feedback8px below that same value. The264px budget is196px hand field +8px gap +60px footer. It preserves existing360px-high layout while freeing height at320px; cards are not shrunk. [First hand green](hand-first-green.log):4 passed.
- Extending the traversal through the HUD found a [second red](hud-red.log): at the64px cap, the focused Room button was fractionally clipped (99.68% visible). Adding8px HUD scroll padding preserves native focus reveal. No custom focus/keyboard engine. [Final focused traversal](focus-green.log):4 passed with unchanged full-visibility/exact-intent assertions.

No renderer, camera, command, authority, privacy, timer, persistence, protocol, dependency, launcher or LAN changes. No speculative flicker diagnosis or auth implementation. The existing scene scroll owner and mounted client/draft ownership remain unchanged.

## Executed checks and evidence

All browser runs were serial, one Chromium worker, no retries, over existing loopback HTTPS/Socket.IO and the reconfirmed disposable PostgreSQL18 `penky-shell-test` (127.0.0.1:55434, DB `penky_shell_test`, test-only credentials/configured tmpfs). Browser fixtures explicitly migrated. Late hand states are validated engine/projector game-message fixtures after real guest/lobby/start setup, **not UI-completed36-card games**. No shared/valuable database was used.

With `PENKY_TEST_DATABASE_URL` set for that disposable DB:

```sh
node node_modules/@playwright/test/cli.js test tests/browser/table-hand.spec.ts --grep '360x320|320x640' --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/table-hand.spec.ts --grep 'sequential keyboard' --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/table-hand.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/table-resources.spec.ts tests/browser/table-presentation.spec.ts tests/browser/game-shell.spec.ts --grep-invert 'owner rollback modal|real [48]-seat dealing' --workers=1 --max-failures=2
```

| Check                                                      | Actual result / limit                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused red/green                                          | Initial1 pass/1 clipping failure; first4-case green; strengthened HUD1 pass/1 focus-visibility failure; final4 passed. Retained logs above, not failed runs counted as passes                                                                                                                                                                                                                           |
| [Affected browser gate](browser.log)                       | **32 passed** in4.4min. All hand/click/drag/resource/presentation cases plus five shell safety cases; includes2–8 real bootstrap/projected layouts, synthetic touch and reset/fallback/idle/disposal. Explicitly excludes three owner rollback modal cases and two real4/8 dealing visual cases, which passed at the previous checkpoint; no new whole-shell/complete-browser/motion-suite pass claimed |
| [Fresh `npm run check`](check.log), without DB environment | Format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed;965.68KB chunk warning retained. No dedicated destructive `test:postgres` run; R4/R7 full integration gates remain required                                                                                                                                                                                              |
| Focused independent implementation/backlog review          | No confirmed issues. Read-only source/test/stage-contract inspection; no child runner, live DB/browser/device or independent committed-range verification. Final browser/check results were executed centrally                                                                                                                                                                                          |

Final independent documentation/log/static-screenshot review also found no confirmed issues in counts, links, limits, backlog preservation or scope. No child execution/source re-review or independent screenshot-provenance verification. Local-link target checks (154 targets exist; anchors not validated), targeted source/new-document Prettier and diff checks passed. All seven backlog rows remain open; all four PNG dimensions match their reported viewports.

Vite ended-socket teardown output and deliberate WebGL-failure console errors remain in logs without causal attribution. Trailing whitespace is normalized for diff checks; failure/diagnostic contents remain. Container stopped after verification; no task runner retained. Historical bootstrap/native-discard qualifications remain in their original evidence, not explained or waived by this layout change.

## Durable browser captures and visual limits

Captured in the final gate after reverse traversal to the first card and before its deliberate activation; copied outside disposable `test-results/` before any later runner. Agent inspected all four actual rendered screenshots:

- [360×320 reduced height](keyboard-360x320.png)
- [320×640 narrow reflow](keyboard-320x640.png)
- [360×800 portrait](keyboard-360x800.png)
- [800×360 landscape](keyboard-800x360.png)

They show current provisional assets and the focused native card surface in a **synthetic all36-card checkpoint**. At short heights, the full-size hand occupies much of the table field and seat/zone labels overlap parts of the background composition; HUD content is internally scrollable rather than all simultaneously visible. These are **not** whole-table2/4/8 readability, pre-game-shell consistency, final artwork/public-card legibility or human visual approval. Keep VF01–VF07 open. Physical-device testing and private-LAN HTTPS remain deferred; no real-device compatibility claim.

## Next boundary

This completes only the current reduced-height/HUD reachability correction. Next bounded R3a stabilization task: reproduce/capture **VF02 after-action flicker**, distinguish actual frame/DOM changes from authoritative input fences or intended motion, and fix only a confirmed regression with TDD. Then continue remaining geometry/zoom/reflow/contrast/fallback checks. Do not begin auth, onboarding redesign, final assets or R3b/R6 polish automatically. Existing visual/human/full-shell/real-DB gates remain intact.
