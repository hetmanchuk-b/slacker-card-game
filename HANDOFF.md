# Penky — fresh-session handoff

## Objective and Git state

**Stop for approval of the scene-first active-match shell proposal.** The user rejected the document-style match layout and requires a fullscreen/near-fullscreen game-dominant Three.js surface with secondary HTML overlays/panels. [Bounded proposal](docs/design/active-match-shell-proposal.md) covers desktop/mobile, all existing controls, keyboard/fallback, lifecycle, acceptance and changed remaining-increment ordering. **No implementation is authorized.** Stage11a/12 remain excluded.

At preparation, `main` was clean at **`d037827`**, tracking `origin/main`; no inherited uncommitted work needed preservation. Use `git log -1` and `git status -sb` for this proposal's publication/live state. Preserve unrelated work; `.pi/` and global configuration remain out of scope.

## Proposed direction and approval boundary

Recommend a viewport-filling game shell: dominant wooden-table stage, compact status HUD, persistent native hand/action dock, current authorized notices and one secondary panel at a time (desktop side lane / narrow bottom sheet). Room setup/management is separate presentation, not a connection teardown. Current procedures get prominent attention and accessible responses; no hidden deadline task. Full HTML controls/fallback remain available within the shell. Canvas dominance never replaces information/action access.

This deliberately supersedes the old §4/§7 page-layout target in [table presentation](docs/table-presentation.md), not its privacy/input/reset/resource guarantees. The proposal is not a frozen CSS plan or implementation permission. On approval, amend the owning layout clauses and implement one dependency-ready functional shell increment using existing provisional art **before final-art integration**. Human in-game composition acceptance is required; successful tests alone cannot make the rejected page layout acceptable.

Keep `GameConnection`, `TableMotion`, shared busy guards, chat retry identity and agreement/procedure draft fences stable across shell/panel changes. Missing/uncertain/null state is a shell recovery state, not inferred unassignment. Only projected state decides phase/result/eligibility; no rules, protocol, transport, persistence, dependency or significant architecture change is proposed.

## Shipped work and retained asset checkpoint

Stages1–10 and bounded **11.1–11.10** remain complete within their scoped acceptance, **not Stage11 or milestone D**. [11.10 acceptance](docs/stage-11-10-acceptance.md) owns runtime checks/limits; [Stage11](docs/stages/stage-11.md) and [completion gates](docs/stages/completion-gates.md) retain exit obligations. Executable repetition results remain revision1.3.

Variant A is selected and its bounded proof production completed in `d037827`, but artwork is **not human-accepted or integrated**. [Complete proof/review evidence](docs/design/variant-a/REVIEW.md), [manifest/license](docs/design/variant-a/ASSET-MANIFEST.md) and [source-selection proposal](docs/design/final-assets-proposal.md) remain valid. No new art approval is inferred from the shell request. Return to proof acceptance/separate integration authorization after functional shell acceptance under the proposed order. Do not regenerate or re-investigate completed art without concrete feedback.

The user temporarily ran the project for inspection and then requested shutdown: task-created game/proof servers and temporary review database container were stopped. No server/database is assumed running. Do not use valuable/shared databases or destructive runners without confirming disposal safety.

## Verification and next step

This increment changes proposal/status documentation only. Affected local-link/fenced-block checks and `git diff --check` passed. Independent read-only contract/scope review found **no issues**. The parent also clarified that incoming procedures cannot automatically replace a focused/draft-bearing panel; the direct response alert stays visible and expansion is automatic only when idle. No runtime code/TDD cycle, `npm run check`, browser/DB test, human layout acceptance or Stage11 completion is claimed; prior proof/runtime checks remain in their linked reports, not fresh passes here.

**Exact next step:** obtain approval of desktop/mobile game shell, panel/notice/procedure/fallback behavior and shell-before-art ordering. Do not implement the shell, integrate assets, begin Stage11a/12 or reopen completed stages automatically.
