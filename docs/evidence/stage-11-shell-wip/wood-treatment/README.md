# MVP-05 — existing wooden-table finish refinement

**Technically verified, independently reviewed and human visually accepted.** After the desktop/narrow real-play captures from implementation `e859dcd` were presented, the user replied “Looks good for me”. This accepts MVP-05's existing wooden-table treatment only, not replacement artwork, whole-shell acceptance or MVP-06 continuation. [Stage11](../../../stages/stage-11.md#mvp-05--natural-wooden-table) owns requirements. MVP-04 human visual acceptance is approved; this increment does not accept the whole shell or resolve the potential eight-seat claim-disconnect blocker.

## Bounded implementation

Only the existing procedural finish and shared material/shadow parameters in `src/client/table-scene.ts` change:

- Lower-amplitude, less regular vein/fiber variation and a slightly lighter honey-oak palette. A broad fixed upper-left finish is painted on the wood only, not applied as a global warm filter over cards/controls.
- Existing narrow dark cylinder/rim and rounded lip retain their radii; small depth/color/matte-roughness adjustments distinguish the edge. The existing shared contact-shadow canvas becomes softer, lighter and slightly tighter to cards.
- Same512×512 sRGB wood canvas, same shared shadow canvas, same texture/material/geometry counts and lifecycle. No new asset file, source, dependency, remote request, normal/bump map, lighting rig/shadow pass, shader, render loop or coordinator. No camera, card/back art, layout/input target, motion endpoint, authority, replay, persistence or privacy change.

This is cosmetic tuning of the existing procedural treatment under [presentation §1](../../../table-presentation.md#1-approved-direction-and-boundaries), not import/integration of W-A or a new final asset. The separate [wood/back proof](../../../design/variant-a/REVIEW.md) and replacement source/license/proof/integration gates remain unaccepted and intact. An initial documentation-only review correctly identified that stopping all MVP-05 work for the old proof was unnecessary: that gate is conditional on choosing replacement/imported assets. The parent corrected the checkpoint and used the authorized existing-treatment path instead.

## TDD and verification

The existing browser/framebuffer seam is used, not renderer internals or generated-art helpers. A new four-seat projected-checkpoint test samples two bare-wood patches, checks restrained grain and upper-left finish, locates neutral public stock through the existing framebuffer helper, compares the canvas across state-only reset and captures desktop/narrow. Numeric guards constrain this treatment; they are not a natural-wood quality or human-acceptance oracle.

| Check | Actual result |
|---|---|
| Before implementation | **1 failing test**, [red log](browser-red.log): upper-left minus lower-right red mean was−9.37, failing the>10 finish guard. Upper patch grain spread was15. [Before desktop](before-1280.png) captured before the assertion |
| First focused after-image | **1/1 passed**, [log](browser-first.log): wood-only finish difference27.50, grain spread8 in both patches; neutral face bounds, exact reset canvas and narrow capture passed |
| Full relevant table gate | **80/80 passed**, [log](table-final.log), command `npx playwright test 'tests/browser/table-.*.spec.ts'`; serial Chromium checks include the new test,2/4/8 desktop/narrow public readability, large hands/panels, input, dealing/play/pickup/discard/transfers, motion, hidden/reset/reduced motion, face/privacy, graphics/asset failure, idle and disposal |
| Repository gate | **591 Node passes/18 explicit DB skips**, [log](check-final.log); formatting/lint/server+client types and both builds passed. Existing>500KB chunk warning remains; final JS1,077.79kB/gzip271.83kB |

The table gate includes actual UI/HTTPS/PostgreSQL dealing, play, pickup, discard, private peek and atomic-transfer flows, not just mocks. Projected late-game checkpoints remain explicitly engine/projector wire fixtures, not authenticated persisted late-game play. The existing real two-seat play case adds desktop/narrow captures after accepted play and state-only resync without weakening any input/receipt/no-replay assertions. No application/assertion changes followed the80-case gate.

Standalone destructive `test:postgres`, full transport/whole-shell gates, physical devices/other engines and final R4/R7 were not rerun for this presentation-only increment. Node DB skips are not DB verification. The table log retains ECONNRESET/socket-ended diagnostics and intentional graphics-failure output without unsupported attribution. Prior MVP-04 native-discard failures and animation-readiness test correction remain qualified in [its report](../public-placement/README.md); this pass is not a universal transport fix. MVP-03b49/50 remains incomplete: its separate eight-seat claim disconnect still requires targeted investigation before R4/R7.

## Review and environment

Independent final implementation review found no issues after inspecting code, tests, contracts, retained captures and verification logs. The reviewer ran no tests. The earlier documentation review's confirmed unnecessary-stop finding was resolved by using existing-treatment tuning rather than importing/replacing assets. Main-agent rendered-capture inspection found subdued grain, clear rim separation and neutral readable stocks at desktop/narrow, not human visual acceptance. Final local Markdown file-link checks (201 targets) and `git diff --check` passed.

Docker was initially unavailable; Docker Desktop was started, then a new task-owned PostgreSQL18 container/database `penky-mvp05-test` / `penky_mvp05_test` was created, bound only to127.0.0.1:55438 with task volume `penky-mvp05-test-data`. Initial SQL probe hit the normal initialization restart; a subsequent SQL query confirmed database identity/PostgreSQL18.7 before any runner. No old container/database/account/match was reset or deleted. All mutating runners were serialized. After verification, the task Node/Playwright process check was empty and SQL reported zero other client connections. The task container is stopped (`Exited(0)`), volume retained.

## Retained captures and next boundary

- Existing treatment: [same four-seat desktop fixture before implementation](before-1280.png); [earlier narrow baseline](../public-placement/public-4-360.png) uses two stumps per seat rather than this test's one, so is a finish reference, not an identical composition.
- Current four-seat projected checkpoint: [desktop](wood-1280.png), [360px](wood-360.png).
- Current eight-seat projected checkpoint: [desktop](wood-8-1280.png), [360px](wood-8-360.png).
- Real UI-dealt two-seat game after accepted play/resync, including a large hand: [desktop](real-wood-1280.png), [360px](real-wood-360.png).

**Next:** wait for separate continuation approval before MVP-06 final-card reveal. MVP-05 human visual acceptance is recorded above; the separate claim-disconnect investigation and whole-shell/R4/R7 gates remain open. No Stage11 completion, Stage11a or release advancement.
