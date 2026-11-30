# Stage11 final assets — approval proposal

**Status:** Variant A selected by the user (“Variant A. Approved”), followed by explicit approval of the bounded manifest/license + complete 36-face/back/wood proof increment (“I approve”). The original-art CC0-1.0 approach and the human visual checkpoints below apply. **Runtime integration/replacement is not authorized.** [Approved table presentation](../table-presentation.md) remains authoritative; no P1–P6 decision is reopened. Stage11a/12 are excluded. This does not complete Stage11 or its manual gates.

## Selection recorded; proof approval requested

Selected **W-A + B-A + F-A**. [Complete Variant A proof and review checklist](variant-a/REVIEW.md) and [asset manifest/license](variant-a/ASSET-MANIFEST.md) now implement the approved proof increment. Human review must accept the proof before runtime integration. The option comparison below retains the original proposal for reference; Variant B is not selected. Approval of the original contact sheet was direction/source-selection approval, **not acceptance of finished illustrations or permission to bypass integration verification**.

![Two original visual options: warm oak with classic miniature courts, or quieter oak with fine-line courts](final-assets-options.svg)

[Open full-size contact sheet](final-assets-options.svg). This is a documentation-only vector reference, not a screenshot of current or future gameplay. The cards are 100×140 reference units; they have not been validated at real CSS sizes, under WebGL sampling or on native devices. The illustrated J/Q/K are deliberately simple original two-ended court concepts, not copied commercial-deck art. Their final drawing quality still needs human approval. The sheet samples 6♥, 10♠, J♠, Q♥, K♦ and A♣; it is not a complete deck.

### Option A — warm oak / classic miniature courts (recommended)

Honey-brown oiled oak, narrow dark rim, navy diamond backs with a quiet double border. Ivory faces use opposing indices, conventional numbered pips and small double-ended courts with subdued red/navy accents. This is closest to the approved warm tabletop direction and retains the familiar existing back motif.

### Option B — quiet oak / fine-line courts

Slightly quieter, still warm oak; navy fine lattice backs with one border. Faces retain the same indices, pip layouts and court silhouettes, but court accents follow the red/black suit color rather than contrasting navy. This is a restraint/readability alternative, not a different environment or camera. Fine back lines must be simplified if they shimmer when reduced.

## 1. Current surfaces and bounded replacement inventory

Verified against `src/client/table-scene.ts` (`texture`, `wood`, `back`, `face`, `shadow`), `src/client/style.css` and `src/client/TablePresentation.tsx`:

- The scene currently paints a 256×356 procedural wood image, navy diamond back and rank/suit faces using Canvas2D. Faces have two indices and a single center symbol, not full numbered pip arrangements or court illustrations.
- The rim/background use flat colors. Cards use unlit `MeshBasicMaterial`; the apparent contact shadows are offset translucent card silhouettes. There is **no existing physical light rig to replace**.
- Own-hand sources remain native HTML buttons/text. Cosmetic previews and motion surfaces use HTML/CSS. A face atlas alone would not update these surfaces. Preserve their labels, buttons, geometry, data attributes, authorized face lifetimes and input ownership; do not replace the tray with canvas.
- No shipped standalone artwork manifest or root asset license was found. `package.json` marks the application private; do not infer a license from that flag.

| Proposed asset | Purpose / existing replacement | Source and license | Concrete reference | Integration scope after approval | Visual acceptance |
| --- | --- | --- | --- | --- | --- |
| **W-A: honey-oak surface** | Replace the regular sine-line `wood` canvas painting; keep circular geometry and narrow dark rim | Original deterministic procedural grain, authored for Penky; proposed CC0-1.0, subject to owner approval (§2) | Sheet A, left swatch; `oakA` and `warm` definitions in the SVG; base `#96623D`, rim `#583A29` | One small locally generated color texture; broad subdued grain without pronounced plank seams/knots; no normal/roughness maps or external downloads | Natural at overview size, low contrast behind cards, no visible tiling seam, distracting bands or repeated conspicuous knot; rim remains distinct |
| **W-B: quiet-oak surface** | Same replacement, with less grain contrast | Same original/procedural source and proposed license | Sheet B swatch; `oakB`; base `#906441`, same dark rim | Same seam and resource count as W-A; palette/grain change only | Still reads as warm wood rather than felt/plastic; no loss of card/zone separation; same seam checks |
| **B-A: navy diamond back** | Replace scene `back` painting and CSS-only stripe approximation on back-only previews/motion | Original geometric drawing, no logos or external art; proposed CC0-1.0 | Sheet A back; `diamonds`; navy `#243B53`, ivory border | One shared opaque back design reused by every hidden zone and back-only effect; neutral shared edge; retain current mesh/HTML ownership | Identical deck/stump/opponent/discard backs, 180° symmetry, no identifying marks or face-specific variation, no moiré, border remains crisp at actual sizes |
| **B-B: navy lattice back** | Alternative to B-A, not an additional in-game back | Same original source and proposed license | Sheet B back; `lattice`; same navy/ivory tokens | Same scope as B-A; simplify line density rather than adding shader effects if needed | Same privacy/symmetry checks; fine lattice must not flicker, produce suit-like markings or obscure pile count/labels |
| **F-A: classic readable 36-face set** | Replace single-center-symbol `face()` painting with all ranks 6–10/J/Q/K/A in four suits; coordinate authorized HTML face presentation | Original vector pip shapes, index outlines and two-ended J/Q/K drawings; proposed CC0-1.0. No copied deck, redistributed system font or unverified generated final illustration | Sheet A six sample cards; `six`, `ten`, `jack`, `queen`, `king`, `ace`; red `#A12832`, black `#191919`, stock `#FFFCF3` | One compact local face atlas using existing shared material/geometry patterns; face lookup only from an already authorized `Card`. Reuse the chosen art on authorized HTML card/preview/motion surfaces where shown, without changing native controls or disclosure clocks. Retain readable textual rank/suit labels | Full 36-face audit: correct opposing indices, distinct conventional suits, correct numbered pip counts/positions, distinguishable J/Q/K silhouettes and A; clear at roughly 72×101 CSSpx without hover; no illustration across index area |
| **F-B: fine-line 36-face set** | Alternative to F-A, same complete deck and replacement targets | Same original source and proposed license | Sheet B six cards; same outlines/layouts, suit-color court accents | Same atlas, authorization, HTML and lifecycle scope as F-A; no second deck selector or user preference | Same 36-face/readability checks; linework survives downsampling and red/black vision differences are not the only suit cue |

**Recommendation:** W-A + B-A + F-A, with the shared lighting treatment below. Mix-and-match is permitted in this proposal; shipping multiple selectable themes is not proposed. Final resolution/encoding should be chosen at integration from actual crispness/load evidence, not by introducing a new asset pipeline or a fixed speculative GPU budget.

## 2. Source, authorship and license gate

All proposed artwork is original, not a third-party pack. The local SVG is the concrete source/reference URL for these concepts: [`docs/design/final-assets-options.svg`](final-assets-options.svg). It was prepared for this Penky proposal by the coding assistant; **it is an illustrative draft, not verified final shipping art**. No external texture, illustration, font, stock image or model was downloaded or added. No claim is made that a human illustrator has supplied or approved a final deck.

The user approved the original-art **CC0-1.0** approach and bounded production increment. The [manifest](variant-a/ASSET-MANIFEST.md) records the asset-only grant, actual assistant-authored provenance and accompanying official CC0 text; it does not relicense Penky code or unrelated files. The grant is not inferred from the repository's private status. Any later third-party substitution must return for source/license approval.

Before producing final assets (including the complete proof), add the source/asset manifest and accompanying license text required by presentation §8: stable asset ID/path, actual author/provenance, source URL or repository source path, license identifier/version and confirmed grant, modifications, attribution obligations and generated output mapping. CC0 has no mandatory attribution; retain provenance nevertheless. Record each planned face illustration, pip/index source, wood and back, not just the atlas container; update the manifest with actual generated paths/modifications as production proceeds. Do not invent a human author or assume permission to redistribute Georgia/system font files. Preview text uses local system fonts only; propose original outlined index lettering for shipping art and leave system UI fonts unchanged.

## 3. Shared lighting/finish — no additional asset

Use a broad warm upper-left highlight and gentle lower-right shade on the **wood only**, plus the existing restrained shared contact-shadow approach. The SVG's `warm` gradient is a direction reference, not a physically lit render. Keep faces/indices neutrally colored and matte; no tint variation by suit or hidden identity.

Stay with the existing unlit material path and a baked/procedural surface treatment; do not add HDRI, lights/shadow maps, bloom, varnish, custom shaders, environment meshes, furniture, cameras or dependencies. Modest shadow softness/opacity tuning is allowed only if the top/bottom order and clear indices remain readable. No idle animation. This realizes the approved restrained lighting impression without turning an asset slice into a renderer redesign.

## 4. Integration boundaries (future work, not authorized here)

- Stay in the existing scene/card presentation and CSS/HTML seams. Reuse `TableMotion`; no coordinator, replay queue or movement-semantics changes. Inspect affected callers/tests before edits.
- Artwork may contain a complete static public deck, but hidden card IDs must never select an atlas region or cause face-specific geometry, loads, DOM content, material variants, edges, hover previews or caches. Only already authorized faces may be instantiated/displayed. Do not pre-create hidden face meshes/textures. Preserve authorized face release/reset behavior.
- Use the exact same opaque back and edge across all hidden zones and cosmetic paths. No deck/discard face thumbnails or historical-face gallery. Do not change D002 peek/reveal lifetimes, penalty source-only baselines or discard proof conditions.
- Bundle locally; no runtime third-party requests, dynamic remote fonts or credential-bearing asset requests. Handle failed loads with readable flat rank/suit cards/common backs and current labels, never blank controls. Preserve renderer-only recovery and usable HTML if WebGL fails.
- Dispose resources and cancel transient references via current teardown/reset paths. Preserve idle/on-demand rendering, singleflight, receipts, command counts and immediate state ownership. Asset completion cannot dispatch commands or delay acknowledgement.
- No new card geometry/hit regions, sorting, rules, legality hints, turn hints, socket fields, persisted preferences, package additions, public contracts or architecture. Preserve fixed camera/local orientation, native HTML hand controls, keyboard/focus/touch, reduced motion and all text alternatives.

## 5. Approval and visual acceptance checkpoints

### Checkpoint A — before runtime integration

The user selected W-A/B-A/F-A and approved the original-art grant/acceptance approach and bounded proof production. The [complete proof](variant-a/REVIEW.md) now awaits human review. Before final-asset production, record the approved sources, authorship/grant and accompanying license files in the manifest (§2). Then, within the specifically approved asset-production increment, prepare the complete 36-face proof and wood/back proof at enlarged and actual display sizes. Human review must accept court quality, conventional suit/pip layouts, index readability, back symmetry and wood restraint **before those assets replace runtime surfaces**. The present six-card SVG is not that proof. If the courts are not sufficiently classic, revise the original drawings within this direction; do not silently import another deck.

### Checkpoint B — integrated visual acceptance

After a separately authorized integration, provide real current-client captures, not this concept sheet, for human approval:

- 2/4/8 seats at desktop and 360×800 portrait; review geometry for all counts 2–8. Preserve labels, circular overview and ordered HTML public stack. Inspect ordinary/small/36-card hands, exposed indices, separated local stumps and deck/discard distinction. Check DPR1/2, browser zoom/reflow, normal/reduced motion and narrow-page overflow.
- Neutral off-white faces and distinct rank/suit shapes at actual hand size, with no hover dependency. All 36 faces checked for rank/suit correctness; pips match 6–10; traditional two-ended court artwork stays subordinate to indices. Red/black alone must not carry suit information.
- Rendered labels meet 4.5:1 text contrast (3:1 large text); meaningful control boundaries meet 3:1. Inspect rendered context rather than treating palette tokens as proof. Native focus remains visible; targets retain current safe-size/HTML fallback behavior.
- Compare all hidden back surfaces, including drag/dealing/transfer/discard overlays. Observe actor-only disclosures and donor/recipient transfer boundaries, then rollback/resync/pause/disconnect/clear: no stale face, suit-specific edge or face-dependent back. Inspect art during movement as well as at rest.
- Preserve keyboard-only access, touch click alternatives and assistive-technology-readable labels; no decorative double announcements or imagery replacing button names. Human native-device/AT/other-engine checks remain explicitly unverified unless actually performed.
- Record local-only loading, asset-failure fallback, WebGL failure/recovery, repeated mount/unmount, texture disposal, resize and idle rendering evidence. Record actual payload/resource changes; the existing approximately945KB chunk warning is not resolved by this proposal and is not a reason to expand scope.

For later integration, use test-first observable regressions where behavior/resource/failure paths change; extend existing presentation/resource/privacy/browser tests, not screenshot-only assertions. Run `npm run check` and the affected browser suites; run the full relevant browser/real-PostgreSQL gates at the applicable checkpoint/stage exit with a confirmed disposable database and serial mutating runners. Obtain independent review before publishing the integrated increment. Existing tests/builds do not substitute for the human visual checkpoints, and no requirement in [Stage11](../stages/stage-11.md) or [shared completion gates](../stages/completion-gates.md) is waived.

## 6. Original proposal verification boundary (`444c44b`)

Executed: source/contract inspection; XML parse, unique-ID and internal-reference checks for the SVG; local Markdown link-target checks; `git diff --check`; and a Chromium render of the contact sheet inspected by the agent. The initial direct-file SVG screenshot timed out; that browser was closed in `finally`. A subsequent isolated inline-SVG screenshot succeeded. This is preview evidence only, not game/browser-flow or human visual acceptance.

Independent read-only review identified one confirmed issue: the draft delayed manifest/license files until shipping rather than the approved pre-final-asset gate. §2 and Checkpoint A now require them before final-asset production; the checkpoint is aligned. No runtime behavior changed, so no TDD implementation cycle, `npm run check`, game/DB suites or final-art acceptance is claimed. Those are the original proposal checks, not the later proof increment's checks; the latter are in [the proof review report](variant-a/REVIEW.md). Publication state belongs in the current [checkpoint](../../HANDOFF.md). The current stop is human proof approval before runtime integration; do not begin integration, Stage11a or Stage12 automatically.
