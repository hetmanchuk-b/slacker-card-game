# Variant A — bounded 36-face integration

## Scope and behavior

Implements only the existing approved36 SVG faces from [the manifest](../../../design/variant-a/ASSET-MANIFEST.md). No artwork regeneration, dependency, back/wood replacement, camera/layout/command/rule/transport/persistence change. After implementation checkpoint `9c6eb41`, the user explicitly confirmed **“Face/flicker accepted.”** This accepts integrated face appearance and the reported flicker correction only, not broader interaction, wood/coherence/room/whole-shell or R4/R7/Stage11 acceptance. No device/browser/session details were supplied with this confirmation.

- `src/client/card-face-art.ts` bundles the entire fixed local deck as data URLs. Development loads all36 raw artwork modules independently of game identity; production embeds them in the existing client chunk. No rank-dependent image HTTP requests or external assets. Artwork availability is not hidden-card knowledge.
- `table-scene.ts` still creates/reuses textures only for current authorized hand/public faces. It keeps the existing readable flat rank/suit fallback until decoding succeeds, then paints the accepted SVG into the existing256×356 sRGB canvas texture and renders on demand. Material disposal cancels handlers; a current-material identity check rejects obsolete results. Hidden backs/edges, authorized face lifetimes, reset fences and on-demand visibility behavior remain unchanged.
- Authorized drag and motion faces use the same SVG with existing text underneath as a decode-failure fallback. These decorative images add no accessible controls, face history, disclosure duration or input path. Existing hidden/dealing/discard surfaces remain back-only. Existing cancellation removes the entire overlay.

## Test-first and failed-run qualifications

1. New rendered-design test failed against the provisional King of hearts: mean RGB difference32.02 versus required<12. After integration, all36 independently rasterized approved sources pass against actual hand framebuffer pixels. One intervening test-only duplicate-card fixture error was corrected (the all36 sweep reached the opponent's fixed6 of spades).
2. Existing drag test augmented with actual SVG-image/decode assertions failed before overlay integration, then passed. Public-play motion also verifies an SVG image decoded at the original240px source width; existing label/ownership/receipt/reset assertions remain.
3. New failure injection verifies visible red fallback ink, usable native action and Table ready despite invalid image data. Delayed-load injection holds face images through replacement/epoch reset/disconnect, then completes decoding and verifies no GPU draw/texture resurrection after teardown. Initial late-load runs timed out because the test tried to reach Disconnect without opening Room. Diagnostic changes to image completion and input method did not fix it; opening the existing Room panel did. These were not production decoder failures. All runners settled before the next run.
4. Initial full table batch:74/78 passed. The four failures were public/pickup pixel bounds: approved borders separate formerly connected ivory stocks; court artwork also contains small ivory islands. The first detector correction yielded8/9 focused passes, still selecting an island in narrow8-seat composition. The final helper preserves original stock-color thresholds, selects tall stock strips and merges only aligned contiguous components. All original geometry/readability/label/endpoint assertions remain unchanged. Final focused public/pickup9/9 and final full table78/78 passed. No production layout change was needed.
5. Initial typecheck failed because the server-side typecheck also includes client `.ts` files without Vite's `ImportMeta.glob` declaration. The local Vite client type reference fixes this without changing project-wide configuration. Final checks pass.

## Executed verification

Node26.13.1/npm12.2.2; serial Chromium/HTTPS/PostgreSQL18 runs. Docker Desktop was initially stopped and was started using its CLI. Before starting the known disposable `penky-shell-test`, inspection confirmed its `_test` database, fixture credentials and loopback55434 binding. Its inherited anonymous volume and malformed-looking tmpfs destination mean stopping does **not** prove data erasure. No unrelated database/container was used or removed. Final container status:Exited(0).

```sh
node --test docs/design/variant-a/generate.test.mjs
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/table-public.spec.ts tests/browser/table-pickup.spec.ts
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/table-*.spec.ts
npm run check
git diff --check
```

- Source/proof audit:3/3 passed; all36 originals unchanged, with original path-based indices/pips/courts and CC0 provenance/license retained.
- Final focused public/pickup:9/9 passed.
- **Final complete table selection:78/78 passed**,13.7 minutes. Includes new all36/failure/late tests; existing real2/4/8 dealing, draw/play/peek/pickup/discard/penalty completion, ordinary-gap/hidden/resync continuity, projected3–8 layouts, large-hand/key/touch access, authorized motion privacy, context loss/recovery, reduced motion, same-count replacement/texture disposal, idle GPU and partial-initialization cleanup. Real browser flows use HTTPS/PG; deliberately arranged late-game states remain engine/projector fixtures, not UI-completed full matches. The78-test selection is **not** the older85-test table/bootstrap gate or a whole-browser gate.
- Fresh `npm run check`: formatting, lint, both typechecks,579 Node passes/9 environment-dependent DB skips and both builds. No DB URL supplied to this command. Client JS1068.08KB/gzip268.64KB; previous checkpoint968.35KB, approximately99.73KB added for fixed artwork and integration. Existing>500KB warning remains, not permission for speculative chunking. Faces remain per-visible-face shared256×356 canvas textures with existing mipmaps; existing same-count/disposal/idle GPU assertions pass. No new performance certification is claimed.
- `git diff --check` passed. Independent read-only implementation review found no confirmed issues; its limits include no executed checks and no isolated intermediate delayed-load eviction/hidden/context-loss experiment. The delayed-load test proves final teardown; the existing suites separately cover eviction, hidden/reset/context recovery. Focused source-only follow-up found no issues in the pixel helper, confirmed original assertions/discard branch remain unchanged, and did not execute runners.

## Retained actual-browser captures

These images are test evidence, not human acceptance or physical-device certification. Agent inspection confirms the accepted court/pip drawings appear at the existing face sizes; wood/whole-shell coherence is not approved by this report.

- [Desktop King](variant-a-king-desktop.png), [readable failure fallback](readable-fallback.png): real guest bootstrap, explicitly projected authorized hand.
- [Real settled play desktop](real-settled-play-1440.png), [real settled play narrow](real-settled-play-360.png): UI-dealt ordinary play through real HTTPS/PG, not injected hands.
- Projected current public piles after real guest bootstrap: [2-seat desktop](public-2-1280.png), [360](public-2-360.png), [320](public-2-320.png); [4-seat desktop](public-4-1280.png), [360](public-4-360.png), [320](public-4-320.png); [8-seat desktop](public-8-1280.png), [360](public-8-360.png), [320](public-8-320.png).

## Remaining boundary

Human face appearance and reported flicker are accepted as recorded above. Broader interaction and wood/coherence/room/whole-shell acceptance remain open. R4/R7/release, standalone destructive PostgreSQL, whole-browser/bootstrap/full-match/successor, deployment/recovery and real manual multiplayer gates were not newly run or closed here. Prior qualifications remain in their owning reports. Back/wood integration is unapproved. Next dependency-ready approved increment: player-facing Chat exclusion only, preserving backend/tests/storage/privacy; penalty presentation/hand-click is a separate later increment. Stop after documentation/commit/push.
