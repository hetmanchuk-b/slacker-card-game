# Stage 11.2 — static table acceptance

**Scope:** read-only live presentation, not Stage11 completion. Implements the next bounded slice after the approved [presentation specification](table-presentation.md). No raycast command dispatch, cosmetic drag preview, movement animation, final artwork or Stage11a behavior is included.

## Delivered boundary

- `TablePresentation.tsx` composes a noninteractive Three.js overview with a decorative private HTML hand tray. Existing native gameplay, procedure, chat, history and result controls remain the only interaction paths.
- `table-scene.ts` renders a circular oak-colored table, shared navy backs, per-seat hand/stump zones, deck/discard and the current ordered public stack. Only current public table cards receive face materials; the private tray uses only the viewer's current own hand. No transient reveal/peek/transfer is copied into the scene or reconstructed from history.
- Clockwise layout rotates around the viewer for every count2–8. Public status/ordinary turn/leader labels do not infer dealing order or disable illegal attempts. Full current counts, card labels and table order remain readable in existing HTML.
- The renderer initializes only when its field enters the viewport, coalesces deferred work to the latest view, skips unchanged geometry and has no idle loop. Hidden/off-screen work does not become a command or receipt barrier. Resize updates projection; branch/game replacement, unavailable baseline and unmount discard the old scene. WebGL/2D failure leaves HTML usable; explicit graphics recovery replaces only the renderer canvas.
- Geometry, back/wood resources and current face materials are reused and released on teardown or partial initialization failure. The private hand uses a modest overlap for small hands and a non-overlapping scrolling row for large/narrow layouts. This is a static decorative tray, not the future raycast hand-input surface.
- Added direct `three` and development `@types/three`0.187.0 dependencies and lockfile entries. No server, wire, authority, persistence or rules contract changed.

Art is provisional, generated locally by the client code: simple wood/back patterns and system-font rank/suit faces, with text-labeled private cards. No final illustrations, external textures, new fonts or runtime third-party asset requests were added. Final licensed card artwork, polished lighting/materials and the full presentation layout remain later Stage11 work, not silently completed requirements.

## Executed verification

All mutating runners were serial and used a task-created, isolated PostgreSQL18 Docker container with tmpfs and a random localhost port. No inherited database URL or valuable/shared database was used.

| Check | Result / limits |
| --- | --- |
| Test-first tracer | New real two-seat browser test failed on missing presentation before implementation, then passed |
| Focused renderer gate |10/10 browser tests passed: real bootstrap plus explicitly projected late-state fixtures; all seat counts2–8,1280/768/360px containment and non-overlap,35-card own-hand reachability, viewport resize, context loss/recovery, initial WebGL failure, partial2D failure, state-only reset without commands, idle draw calls and texture/listener teardown |
| Normal `npm run check` | Formatting, lint, server/client types, Node tests and both builds passed;556 Node tests passed,9 DB suites skipped without the DB variable. Vite reports a925KB minified /251KB gzip client chunk warning; not a build failure or a release-size guarantee |
| Complete `npm run test:browser` |101/101 passed in18.0min on Chromium over actual HTTPS/PostgreSQL; includes all prior flows and genuine2/4/8-seat UI-completed matches, privacy and final state-only resync |
| Dedicated `npm run test:postgres` |219 passed,2 explicitly optional extended-capacity cases skipped; no failures |
| Dependency installation audit | Both npm installations reported zero vulnerabilities; no audit suppression or forced dependency downgrade |
| Visual inspection | Agent inspected generated4/8-seat desktop/narrow table screenshots; fixed card UV mapping and label clipping. Automated layout checks include2-seat local orientation and all other seat counts. This is not human/native-device/other-engine acceptance |

Reproduce using the existing commands in [browser verification](browser-client.md#verification) and a **confirmed disposable** database. Focused command: `npx playwright test tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts`. Tests save authorized table-only screenshots under ignored Playwright output directories, not a permanent credential-bearing trace archive.

## Failed-run qualifications and review

- Initial renderer startup exposed React StrictMode same-canvas context loss; removed forced context loss in favor of explicit resource disposal. Renderer initialization is now deferred/cancelable rather than allocating twice during StrictMode setup replay.
- Early eight-seat setup runs lost baselines while eagerly rendering every client. Receipt tracing showed prompt receipt emission, not permission to extend transport deadlines. Deferred/coalesced work and viewport-lazy graphics avoid off-screen startup work; the final complete gate passes with existing deadlines/quotas unchanged. No universal GPU/startup latency guarantee is inferred.
- A first full browser command timed out at1200s after reaching72/100 tests and reported claim/dealing failures and horizontal overflow. It is **not** counted as a pass. Matching workers were settled before another runner. The final101-test complete run above supersedes it, without retries or weakened assertions.
- Independent review identified clipped seat labels and leaked resources on partial initialization. Added failing containment/2D-failure regressions, then fixed resource release, label fitting and the compact768px case. Full-suite large-hand overflow was reproduced and fixed with the grid item's `min-inline-size: 0`. A test-only innerText/textContent mismatch was corrected to compare the same per-card text surface, without changing expected cards.
- Temporary transport/socket diagnostics were removed; no transport code change remains.

## Remaining boundary

Stage11 is not complete. Next is the bounded raycast click-equivalence increment, through existing `GameConnection` methods; drag previews and movement animations follow separately. All [shared completion gates](stages/completion-gates.md) remain applicable. Human visual usability, physical touch, assistive technology, Firefox/Safari and final-asset approval are unverified. The current overview relies on full-size HTML alternatives for card inspection/actions; screenshots and wire tests do not certify a finished interactive3D table.
