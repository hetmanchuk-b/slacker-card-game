# Variant A — complete asset proof for human approval

**Status:36 existing face SVGs accepted and integrated with [bounded technical verification](../../evidence/stage-11-shell-wip/variant-a-faces/README.md). Human integrated-shell acceptance and back/wood proof acceptance/integration remain pending.** The user approved Variant A and the bounded asset-production increment. This proof implements that scope only. [Presentation §10](../../table-presentation.md#10-approved-decisions-and-remaining-authorization-boundary) records the approval; [source/asset manifest](ASSET-MANIFEST.md) and [CC0-1.0 license text](LICENSE-CC0.txt) were recorded before artwork generation. That original production increment changed nothing in `src/`, dependencies, wire contracts or gameplay. The subsequent face-only integration changes existing authorized face presentation only; Stage11a/12 remain excluded.

## Please review these proofs

### All 36 faces — enlarged

![All 36 original Variant A faces, enlarged](faces-enlarged.png)

[Scalable enlarged proof](faces-enlarged.svg). Rows: **hearts, diamonds, clubs, spades**. Columns: **6, 7, 8, 9, 10, J, Q, K, A**. Each card is 140×196 CSS units in this proof. [Individual SVG faces](faces/) are 240×336 with a common 100×140 vector view box. [Compact 9×4 atlas source](faces-atlas.svg) contains the same artwork; runtime rasterization/GPU sampling is recorded in the manifest and integration evidence.

### Actual target hand size

![All 36 faces at 72 by 100.8 CSS pixels, DPR1](faces-actual.png)

[Actual-size SVG](faces-actual.svg). Cards are **72×100.8 CSSpx** at 100% browser zoom without image scaling. Markdown viewers may shrink the image; open the SVG/PNG at native size to judge indices. The original outlined rank paths do not depend on installed fonts. Agent inspection led to enlarging the `10` indices before this proof. No hover is needed to inspect a face; real overlapping-hand hit/readability checks still belong to integration.

### Wood, rim and the single shared back

![Original honey-oak surface, navy double-border diamond back, and actual-size card samples](surfaces-proof.png)

[Scalable surface proof](surfaces-proof.svg), [wood source](wood.svg), [single opaque back](back.svg). The oval is a flat art/finish preview, not a render of the game camera or an approved layout change. Warmth is baked into the wood alone. The neutral ivory stock, opaque navy back and common edge have no suit-dependent variants. No room, lighting rig, environment map, varnish, shader or idle animation was added.

## Human approval — faces accepted; back/wood pending

After reporting that the runtime cards do not match this design, the user explicitly confirmed approval to integrate these existing36 face SVGs, leaving backs and wood unchanged. [D014](../../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) records this bounded authorization. It does not certify integrated readability/privacy or overall visual acceptance. The original review checklist below is preserved; back/wood items remain open.

Please accept or identify specific corrections to:

1. **Court quality:** J cap/feather, Q crown/flower and K cross-crown/beard/sword read as restrained traditional double-ended courts. Navy/red accents stay subordinate to indices. These are original simple drawings, not licensed copies of an ornate commercial deck.
2. **Complete deck:** all four conventional suits, ranks and opposing corner indices are clear; 6–10 have the right number/layout of pips; aces have one central suit; J/Q/K are distinguishable without relying only on color. Inspect all 36 faces, including `10` and Q at native target size.
3. **Back:** identical navy/ivory diamond pattern in every hypothetical hidden zone, opaque interior, 180° symmetry, no logo/unique marks. The proof has one back file, not rank/suit/back variants. Actual-size lines should not shimmer or merge distractingly.
4. **Wood/finish:** honey oak, subdued natural grain, darker narrow rim and restrained warm upper-left finish. No pronounced repeating knot/plank seam, busy decoration or tinting of faces.

Approval of these proofs is **not** gameplay/privacy/accessibility/stage-exit certification. The smallest face-only runtime-integration increment is now explicitly authorized, preserving HTML controls/labels, authorized face lifetimes, existing inputs/commands, `TableMotion`, disposal/reset/fallback and all P1–P6 guarantees. Do not import the back/wood proofs into the game without separate approval.

## Production and verification evidence

- Source: original deterministic `generate.mjs`, Node built-ins only. `generate.test.mjs` tests the generated files rather than importing private drawing helpers. It verifies 36 rank/suit combinations, opposite indices, pip counts, court halves, font-free/local static art, atlas completeness, declared review sizes and repeat generation. Initial red run: **3 failed** because the generator/output did not exist; subsequent green run: **3 passed**. These are asset-output checks, not gameplay TDD.
- `render-proof.mjs` uses the existing Playwright/Chromium installation; no server/database is needed. It renders three DPR1 PNGs offline with HTTP(S) requests blocked. Agent inspected enlarged, target-size and surface captures. The pixel check compares the common back against its 180° rotation at widths 72/144/240 and verifies interior alpha=255; small antialiasing differences are tolerated (<0.25 mean channel value). Actual measured differences were approximately 0.00024/0.00017/0.01447 respectively.
- Run `node --test docs/design/variant-a/generate.test.mjs`, then `node docs/design/variant-a/render-proof.mjs` to reproduce source/preview evidence. Assets and derivatives are CC0-1.0 as recorded in the manifest, not external font/pack downloads. The accompanying legal text came from the official Creative Commons source.
- XML parsing, unique-ID/local-reference and static-art checks passed for all **42 SVGs**; affected Markdown file-link checks and `git diff --check` passed. The three new proof scripts passed a separate Prettier check (repository formatting globs exclude `docs/`). `npm run check` passed: format/lint/server+client type checks, **572 Node tests passed / 9 DB skips**, server/client builds. No DB URL was configured. The build retained the **945.43KB** JS chunk warning; this proof is not bundled into the client.
- Independent read-only review found **no issues**, including provenance/license scope, complete faces/back and separate human/integration gates. The reviewer did not rerun generators/tests/renders; the executed evidence above is from the parent agent.
- No game/browser-flow/real-PostgreSQL acceptance, native-device/assistive-technology/other-engine review, or integrated human artwork acceptance was claimed by the original production evidence. The later face-only approval above does not retroactively expand those test results. All Stage11 exit obligations remain. No pre-existing runtime investigation was repeated.
