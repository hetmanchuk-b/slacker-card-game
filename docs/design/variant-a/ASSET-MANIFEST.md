# Variant A — original asset manifest

**Pre-production record:** created before the generator/artwork. The user selected Variant A and explicitly approved the bounded manifest/license + complete 36-face/back/wood proof increment. The proposal's original-art CC0-1.0 grant and proof-before-integration checkpoints apply. **Runtime integration and human final-art acceptance are not approved.**

## Provenance and grant

- Author/provenance: original vector drawings and deterministic procedural construction authored by the coding assistant for Penky in this increment, derived from the repository's approved Variant A concept (`../final-assets-options.svg`), not a third-party deck, image generator output or human illustrator commission.
- Source: repository-local `generate.mjs`. All pip shapes, index outlines and J/Q/K drawings are original path definitions in that source. No font files, copied deck branding, stock images or external artwork are used. Proof files contain no font-dependent visible text; surrounding review prose uses the reader's local fonts.
- Asset-only grant: **CC0-1.0**, owner-approved through Variant A selection followed by explicit approval of this bounded production increment, to the extent applicable rights are held. The application and unrelated files are not relicensed. No guarantee of copyright eligibility or legal clearance is implied by assistant authorship.
- License text: `LICENSE-CC0.txt`, copied verbatim from <https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt>. Attribution is not required by CC0; retain this provenance record.
- Modifications from concept: complete all 36 faces; replace preview font-rendered indices with original path outlines; correct conventional 6–10 pip arrangements; refine differentiated double-ended courts; center the shared back pattern for exact rotational symmetry; create review sheets at enlarged and 72×100.8 CSS-unit sizes; use original low-contrast deterministic oak grain with baked warm illumination.
- Review state: produced proofs require human review for court quality/readability/wood finish before replacement of any runtime surface. The old concept is not final-art acceptance.

## Stable asset IDs and generated outputs

| IDs | Purpose/source | Output mapping | License / attribution |
| --- | --- | --- | --- |
| W-A | `generate.mjs`: original deterministic oak curves and surface-only warm gradient | `wood.svg` (512×512), `surfaces-proof.svg` (enlarged and overview samples) | CC0-1.0; none required |
| B-A | `generate.mjs`: original navy/ivory diamond paths, centered double border, shared stock/edge | `back.svg` (240×336); same back reused in `surfaces-proof.svg` | CC0-1.0; none required |
| P-A-hearts / diamonds / clubs / spades | `generate.mjs`: original conventional suit paths | Embedded in each applicable `faces/{rank}-{suit}.svg` and `faces-atlas.svg` | CC0-1.0; none required |
| I-A-6 / 7 / 8 / 9 / 10 / J / Q / K / A | `generate.mjs`: original rank path outlines; no font data | Embedded as two opposing indices on each applicable face and atlas cell | CC0-1.0; none required |
| C-A-J / Q / K, each of hearts / diamonds / clubs / spades | `generate.mjs`: original court drawing with rank-distinct cap/crown, garment and accessory; two-ended | Embedded in each corresponding court face and atlas cell (12 illustrations) | CC0-1.0; none required |
| F-A-{rank}-{suit}, rank=6,7,8,9,10,J,Q,K,A; suit=hearts,diamonds,clubs,spades | Original composition of the corresponding P-/I-/C-A sources above; nine ranks × four suits = 36 individual face records under this exact expansion | `faces/{rank}-{suit}.svg` (240×336); `faces-atlas.svg`, row order hearts/diamonds/clubs/spades, columns 6/7/8/9/10/J/Q/K/A | CC0-1.0; none required |
| Proof derivatives | Same generated artwork, not alternate themes or runtime inputs | `faces-enlarged.svg`, `faces-actual.svg`, `surfaces-proof.svg` and their corresponding `.png` review captures | CC0-1.0; none required |

`generate.mjs` is covered by this asset-only grant as the artwork source. `generate.test.mjs`, this manifest and the review report are project tooling/documentation, not additional third-party asset sources. Generation is deterministic and uses only Node built-ins. Run `node docs/design/variant-a/generate.mjs` to reproduce the listed SVGs. Run `node --test docs/design/variant-a/generate.test.mjs` for the asset-proof checks. `node docs/design/variant-a/render-proof.mjs` uses the existing Playwright/Chromium installation to reproduce the DPR1 review PNGs and check rendered back opacity/rotational symmetry at 72/144/240px. These commands do not touch `src/`, dependencies or runtime assets. Review PNGs are evidence only; no raster/GPU texture format or sizing is selected for integration here.
