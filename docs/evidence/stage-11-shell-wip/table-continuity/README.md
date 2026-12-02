# VF02 — neutral tabletop continuity across action/state gaps

**Bounded Stage11 increment on `b1e2358`, not whole-shell/visual acceptance.** Human feedback confirms flicker on card interactions/every move and improved card size; provisional face artwork is not accepted. [D014](../../../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) records face-only Variant A integration approval, MVP Chat exclusion and the presentation-only penalty request. Those three implementation slices are **not part of this fix**. No engine, client stream/authority, wire, receipt, rules, persistence, assets, dependencies or camera changes.

## Demonstrated cause / correction

`GameStream` deliberately clears its snapshot between an action and the next state. `GameConnectionView` previously unmounted `TablePresentation` whenever that view disappeared, destroying its canvas/renderer and rebuilding the entire tabletop on the next baseline. The real held-state regression reproduced a missing canvas after one draw; [original red](red.log) failed with expected1/received0, before production edits. This is a concrete full-table discontinuity, not proof that every reported flicker has the same cause.

The existing renderer now survives **observing action/state gaps only**, keyed by the existing reset `interactionRevision`. A nullable view immediately clears scene cards, authorized face materials/textures, targets, labels, hand controls and motion in layout work; no previous snapshot/hand/disclosure is retained. Only neutral wood/rim/background remain. Canvas identity, bounds and a wood-only pixel patch remain unchanged. The unavailable-state warning remains visible; no state reset or recovery is concealed, no old command becomes eligible, and the stream's snapshot invalidation/receipts are unchanged.

Disconnect, uncertainty/failure and assigned-null state still remove the table. Existing reset/epoch/route revision boundaries replace it; native fallback/recovery, idle behavior, current-paint input fences and `TableMotion` remain intact. No rendering framework or animation coordinator was added. This addresses renderer teardown/recreation, **not removal of the required state-gap card clearing or universal flicker acceptance**. Human recheck remains necessary.

## TDD, review and qualifications

- [First green](green.log): original two draw cases passed after the nullable neutral-table change. Expanded desktop/narrow real UI-dealt ordinary-play cases add own-face pixel clearing. The first broad pixel detector incorrectly included the recovery warning's white HTML text in a canvas-element screenshot: [expanded failure](expanded.log), [diagnostic](pixel-diagnostic.log). The final test measures the pre-existing own-hand card region instead; it first proves card-stock pixels exist there, then requires zero during the gap. No production privacy assertion was relaxed. [Expanded four-case green](expanded-final.log) passed.
- [First64-case selection](browser-gate.log) was **interrupted by the600s command timeout after60 reported passes**, not a clean gate. Process inspection confirmed no surviving Playwright runner before the serial rerun. [Completed rerun](browser-final.log): **64 passed in10.1min**, including hand/focus/large-hand, all affected motion types, reset/context recovery, resources/idle, mask and shell cases. This pass predates the final hidden-tab correction below.
- Independent review identified **P1 stale framebuffer on hidden invalidation**: `update(null)` cleared scene resources while hidden without drawing; an unchanged geometry-key return could then skip the neutral repaint when visible again. The real UI-dealt hidden-action/held-state test reproduced **9,447 old card-stock pixels** after visible return: [privacy red](hidden-pixel-red.log), [red capture](hidden-red-gap-play-1440.png). Its first harness attempt [failed waiting for state](hidden-red.log), because the legitimate transport waits for the held action's receipt; the test was corrected to deliver the action while hidden before awaiting state. Production credit/limits and assertions were not changed.
- The smallest correction makes an unchanged **null** view render the cleared neutral scene on return; hidden/disposed rendering remains suppressed and unchanged non-null publications retain their idle behavior. [Final focused gate](review-final.log): **30 passed in4.1min**, including all **six** real draw/play continuity cases at1440/360 and synthetic hidden/return, existing hidden/motion/reset/idle/resource/fallback/keyboard cases. No final all64-case rerun after this two-line source correction is claimed.
- Focused independent follow-up found **no remaining issues**, confirmed P1 resolved and approved this bounded fix. Reviews were read-only, with no independent runners or capture/environment/ancestry verification. Human/native-background-tab/AT/other-engine acceptance is not inferred. Final documentation review found a stale blanket “Variant A awaits approval” roadmap sentence (P2); it now distinguishes approved36-face integration from pending back/wood acceptance. All confirmed findings are resolved.
- [Fresh repository check](check.log) after the final correction passed format/lint/server+client types, **572 Node passes/9 explicit DB skips**, and both builds.967.03KB client chunk warning remains. [Earlier typecheck](typecheck.log) passed; it is not a separate full gate.

## Durable captures and reproduction

Final six scenarios each retain gap/settled screenshots (12 PNGs), plus the qualified hidden privacy-red capture (13 total). Gap views: [desktop draw](gap-draw-1440.png), [narrow draw](gap-draw-360.png), [desktop ordinary play](gap-play-1440.png), [narrow ordinary play](gap-play-360.png), [hidden draw return](gap-draw-1440-hidden.png), [hidden play return](gap-play-1440-hidden.png). Settled ordinary play: [desktop](settled-play-1440.png), [narrow](settled-play-360.png). Captures were copied out before another runner cleared output. They show authorized viewer data only; no credentials, traces, raw authority/history or private wire dumps retained. A held gap intentionally keeps the existing recovery warning visible; the screenshots are not ordinary latency measurements.

`tests/browser/table-continuity.spec.ts` uses real HTTPS/guest/PostgreSQL creation/agreement/start/dealing and, for play cases, the server-owned reveal deadline followed by one graphical hand play. Only browser delivery of the next state (and, for synthetic background cases, its preceding action) is held. Receipts are not forged or bypassed. Tests assert same canvas/bounds/wood pixels, empty hand/stump/deck/motion DOM, no old own-face pixels, current state restored after release and disconnect teardown. These are real UI-dealt games with one play, not completed matches or human playtests. Synthetic `document.hidden` follows existing lifecycle-test patterns; viewports and background events are emulation.

```sh
# Only after reconfirming fixture disposal safety/identity; one serial worker, no retries.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test \
  tests/browser/table-continuity.spec.ts tests/browser/table-presentation.spec.ts \
  tests/browser/table-hand.spec.ts tests/browser/table-resources.spec.ts \
  tests/browser/table-dealing.spec.ts tests/browser/table-play.spec.ts \
  tests/browser/table-pickup.spec.ts tests/browser/table-stump.spec.ts \
  tests/browser/table-transfer.spec.ts tests/browser/table-discard.spec.ts \
  tests/browser/table-feedback.spec.ts tests/browser/game-shell.spec.ts \
  --grep-invert 'owner rollback modal|real [48]-seat dealing to graphical shell' \
  --workers=1 --max-failures=2
# Final focused30 uses continuity/presentation/hand/resources/dealing only,
# --workers=1 --max-failures=1. Full check runs with DB environment unset.
```

Fixture-owned `postgres:18` container `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, public fixture credentials: image/env/ports/mounts were inspected before starting; readiness and `SELECT current_database(), current_user` confirmed before tests. Inherited `/var/lib/postgresql` Docker volume plus `//var/lib/postgresql` tmpfs declaration persists; **stopping does not prove erasure**. All mutating runners were serial. After verification, explicit container stop succeeded and status was `Exited (0)`. Process inspection found no remaining task app/Playwright runner.220 affected-document local Markdown link targets,13-capture count and diff whitespace checks passed.

This is not R4/R7/Stage11 closure. Standalone destructive PostgreSQL, whole browser/bootstrap/drag/click suites, excluded rollback-modal/real4/8 shell-capture cases, complete native matches/successors, deployment and manual multiplayer playtest were not run here; prior evidence retains its own qualifications. Critical gates remain due at their checkpoints. Modern Web Guidance was searched for canvas flicker/lifecycle; no matching guide was applied and no platform API/dependency was added.

## Next boundary

Publish this reviewed flicker-cause correction and stop. Obtain the user's flicker recheck without asserting every whole-screen flash fixed. Next approved implementation is the **36 existing Variant A faces only**, keeping back/wood unchanged, followed in separate increments by player-facing Chat exclusion and the dimmed penalty contribution prompt/hand-click path. Preserve rules, refusal/last-card/closed-stump restrictions, reservations/deadlines/privacy and current server completion. Wood/coherence and overall human visual acceptance remain open; no automatic art/back/wood replacement, Stage11a or deployment work.
