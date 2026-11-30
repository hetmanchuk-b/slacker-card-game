# Penky — fresh-session handoff

## Objective and Git state

**Stop for final-asset option selection/approval.** The user authorized preparing a bounded proposal, not installing, integrating or replacing assets. [Proposal](docs/design/final-assets-proposal.md) and [standalone visual contact sheet](docs/design/final-assets-options.svg) are documentation-only deliverables. Stage11a/12 remain outside scope.

At preparation, `main` was clean at **`b992fe3`**, tracking `origin/main`. No inherited uncommitted work needed preservation. Use `git log -1` and `git status -sb` for this increment's publication/live state; preserve unrelated work. `.pi/` and global configuration remain out of scope.

## Current proposal and approval boundary

Recommend **W-A + B-A + F-A**: honey oak, navy symmetric diamond backs and original classic readable faces with conventional pips and restrained two-ended courts. Option B offers quieter oak, lattice backs and suit-color court accents. Mix-and-match selection is possible; no multi-theme feature is proposed. The SVG contains six schematic card samples per treatment, not a complete/accepted deck or gameplay capture.

All proposed sources are original/procedural, with **CC0-1.0 proposed but not yet owner-confirmed**. No external art/font/package was downloaded or installed. Before producing final assets, confirm the asset grant and record source/authorship, license and attribution in the required manifest/license files; keep actual paths/modifications current during production. Do not redistribute system fonts or treat the contact sheet as verified final art.

User must select options and approve the sourcing/license and human visual checkpoints. Then obtain explicit approval for the bounded asset-production increment: a complete 36-face/back/wood proof requires human review before runtime replacement. Integration and real-layout visual acceptance remain separate checkpoints. Preserve all P1–P6 guarantees and existing seams; no renderer redesign is proposed.

## Shipped state and owning contracts

Stages1–10 and bounded increments **11.1–11.10** remain complete within their acceptance scope, **not Stage11 or milestone D**. No runtime code or asset changed in this proposal. Listed motion types are implemented; final artwork/polish and manual stage exit remain pending. Executable repetition results still follow revision1.3.

- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [completion gates](docs/stages/completion-gates.md): unchanged stage/exit obligations.
- [Table presentation](docs/table-presentation.md) §§5–10: approved interaction, privacy/reset, sourcing, resources, fallback and P1–P6.
- [Browser client](docs/browser-client.md) and [D002](docs/open-decisions.md#d002--transient-disclosure-presentation): shipped input, motion and disclosure boundaries.
- [11.10 acceptance](docs/stage-11-10-acceptance.md): runtime TDD, independent review, gates and real-versus-fixture limits. Use [INDEX](docs/INDEX.md) only for additional owners when needed.

Own-hand sources remain HTML. Reuse `TableMotion`; preserve viewer-specific faces, identical opaque backs, source-only penalty baselines, stationary reservations/illegal peeks, D002 lifetimes, immediate input/ownership/receipts and reset cancellation. No gameplay, wire, persistence or dependency change is authorized by the proposal.

## Verification and remaining limits

Executed: SVG XML/unique-ID/internal-reference checks, affected Markdown link-target checks, `git diff --check` and agent inspection of a Chromium-rendered contact sheet. The initial direct-file SVG screenshot timed out; its browser was closed, and the inline-SVG retry succeeded. Independent read-only review found one manifest/license gate-timing issue, corrected to precede final-asset production in the proposal and checkpoint. No runtime TDD, `npm run check`, browser/game/DB acceptance or human final-art acceptance is claimed. Prior runtime gates remain in the 11.10 acceptance report and are not rerun by this documentation increment. Do not assume a DB/server is running; the previous disposable PostgreSQL container was removed.

Remaining: option/license approval, complete original-art proof, separately authorized integration, human visual/keyboard/assistive-technology/native-touch/other-engine acceptance, Stage11 exit. The approximately945KB chunk warning remains. No final-asset source is selected by this proposal and no Stage11 exit checkbox is newly completed.

**Exact next step:** ask the user to choose **A**, **B**, or **W-/B-/F- IDs**, confirm the original-art grant, and approve the proposed proof/integrated visual checkpoints. Do not begin final assets, Stage11a or Stage12 automatically.
