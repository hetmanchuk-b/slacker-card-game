# Penky — fresh-session handoff

## Objective and Git state

**Stop for human Variant A proof review before runtime integration.** The user selected Variant A, then explicitly approved the bounded manifest/license + complete 36-face/back/wood proof increment. [Review proof/checklist](docs/design/variant-a/REVIEW.md) is the next approval surface. No runtime replacement/integration is authorized; Stage11a/12 remain excluded.

At preparation, `main` was clean at **`444c44b`**, tracking `origin/main`. No inherited uncommitted work needed preservation. Use `git log -1` and `git status -sb` for this increment's publication/live state; preserve unrelated work. `.pi/` and global configuration remain out of scope.

## Produced proof and approval boundary

Selected **W-A + B-A + F-A**: honey oak, one navy symmetric diamond back, original readable faces with conventional pips and restrained two-ended courts. [Enlarged 36-face proof](docs/design/variant-a/faces-enlarged.png), [actual-size proof](docs/design/variant-a/faces-actual.png), [wood/back proof](docs/design/variant-a/surfaces-proof.png); scalable SVGs and individual faces accompany them. Rows are hearts/diamonds/clubs/spades; columns 6/7/8/9/10/J/Q/K/A. Actual-size cards are 72×100.8 CSS units at native image size/100% zoom.

The [manifest](docs/design/variant-a/ASSET-MANIFEST.md) and official CC0-1.0 text were recorded before generation. The approved asset-only grant covers original assistant-authored artwork/source, not application code or unrelated files. No external art/font/model/package was added; source/license/provenance/modification and output mappings are recorded. Rank lettering is original paths, not redistributed fonts. The deterministic generator and tests live only under `docs/design/variant-a/`; no runtime imports, behavior or assets changed.

The user must review court quality, all 36 rank/suit/pip layouts and indices, back symmetry/readability and wood restraint. Proof acceptance is not integrated gameplay/privacy/accessibility or Stage11 acceptance. After acceptance, obtain bounded runtime-integration approval; preserve existing seams, HTML controls/alternatives and P1–P6. Do not substitute external art or redesign rendering.

## Shipped state and owning contracts

Stages1–10 and bounded increments **11.1–11.10** remain complete within their acceptance scope, **not Stage11 or milestone D**. Final assets are now produced as unintegrated review proofs, not accepted/shipped surfaces. Listed motion types are implemented; final runtime artwork/polish and manual exit remain pending. Executable repetition results still follow revision1.3.

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [completion gates](docs/stages/completion-gates.md): unchanged stage/exit obligations.
- [Presentation §10](docs/table-presentation.md#10-approved-decisions-and-remaining-authorization-boundary) records Variant A/proof authorization; §§5–9 retain input, privacy/reset, sourcing, resources, fallback and acceptance guarantees.
- [Source-selection proposal](docs/design/final-assets-proposal.md): selected scope and two human checkpoints; Option B remains unselected.
- [Browser client](docs/browser-client.md), [D002](docs/open-decisions.md#d002--transient-disclosure-presentation) and [11.10 acceptance](docs/stage-11-10-acceptance.md): shipped behavior and runtime verification/limits. Use [INDEX](docs/INDEX.md) only for additional owners when needed.

Own-hand sources remain HTML. Reuse `TableMotion`; preserve authorized faces and release lifetimes, identical opaque hidden backs, source-only penalty baselines, stationary reservations/illegal peeks, immediate input/ownership/receipts and shared reset cancellation. No gameplay, wire, persistence, dependency or significant architecture change is authorized by proof approval.

## Verification and remaining limits

Proof-output TDD: initial **3 failed** (missing generator), then **3 passed**. XML/local-reference/static-art checks passed for **42 SVGs**. Three offline Chromium DPR1 captures were agent-inspected; `10` indices were enlarged. Rendered back 180° comparison at widths72/144/240 passed with opaque interior. `npm run check` passed: **572 Node tests passed, 9 DB skips**, format/lint/types/both builds; existing chunk warning remains. New proof scripts received a separate Prettier check because repository globs exclude `docs/`.

Independent read-only review found **no issues**; details and executed-gate scope are recorded in the proof report. No human artwork acceptance, runtime browser-flow/real-PostgreSQL, native-device, assistive-technology or other-engine certification is claimed. The previous proposal's direct-SVG screenshot timeout remains qualified in its report; current inline proof renders succeeded. No DB URL was configured and no DB runner was started; do not assume a server/database is running.

**Exact next step:** request human approval/corrections to the [complete proof](docs/design/variant-a/REVIEW.md), then bounded integration authorization. Do not integrate assets, begin Stage11a/12, or mark Stage11 exit complete automatically.
