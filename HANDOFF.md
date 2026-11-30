# Penky — fresh-session handoff

## Objective and Git state

**Stop for concrete visual mockup and minimal-scope approval.** The user approved scene-first game-shell direction and shell-before-art ordering, with a physical scene-presented primary hand, minimal HUD, native alternatives without duplicate visible gameplay UI, on-demand panels and stable camera composition. [Seven visual mockups and scope](docs/design/game-shell-mockups/README.md) are the current approval surface. **Do not implement or integrate final assets yet.** Stage11a/12 remain excluded.

At preparation, `main` was clean at **`0569c64`**, tracking `origin/main`. Use `git log -1` and `git status -sb` for this increment's publication/live state. Preserve unrelated work; `.pi/` and global configuration remain out of scope.

## Visual evidence and intended increment

[Overview](docs/design/game-shell-mockups/overview.png); individual PNG/SVG views cover desktop four/eight seats, 360×800 narrow, unchanged-camera chat panel, active-procedure panel, 20-card continuous large hand, and an additional dealing view showing the physical deck. Desktop views are 1440×900. **Static original SVG drawings rendered via offline Chromium, not running-game screenshots, a Three.js prototype, final artwork integration or interaction acceptance.** Synthetic states contain no user data; no final asset/font pack is imported.

The local hand belongs visibly to the game scene: normal fan, full-size continuous scene-space scroll when narrow/large, no website button tray. Desktop panels occupy available margin without changing table/hand positions; insufficient-space panels become native modal sheets over a stationary game, not resized thumbnails. Preserve the complete seat ring, current hand order, safe targets and every existing capability.

The [minimal implementation scope](docs/design/game-shell-mockups/README.md#minimal-implementation-scope-after-visual-approval) reuses the existing scene geometry/materials and extends authorized own-hand meshes/bounds/scroll; repositions existing native `CardDrag` hand source controls onto the scene objects with visible keyboard-focus feedback or explicit HTML mode. **Current `TableClick` only handles deck/stumps**; do not assume mesh hand-play already exists. Adapt current DOM-tray-dependent motion endpoint/rejection geometry without replacing `TableMotion`. No new renderer/camera, command/keyboard engine, queue, protocol or backend is proposed.

Keep `GameConnection`, busy/receipt ownership, chat retries, agreements/procedure draft fences and transient disclosure clearing active across panel/layout changes. D002 never becomes a mesh stump flip, hidden drawer cache or restarted notice lifetime. Source-only penalty baselines, immediate authoritative ownership/input, rollback/resync and shared reset guarantees remain binding.

## Contracts and retained work

- [Presentation](docs/table-presentation.md) records the approved direction/adjustments and pending visual checkpoint. The [first text shell proposal](docs/design/active-match-shell-proposal.md) retains capability/safety analysis, **not** the now-superseded separate native dock or panel-driven resize target.
- [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [completion gates](docs/stages/completion-gates.md): stages1–10 and bounded11.1–11.10 remain scoped complete, **not Stage11 or milestone D**. Runtime evidence/limits remain in [11.10 acceptance](docs/stage-11-10-acceptance.md); executable repetition results still follow revision1.3.
- Variant A remains selected and its unintegrated proof produced in `d037827`; [proof/verification](docs/design/variant-a/REVIEW.md) and [manifest/license](docs/design/variant-a/ASSET-MANIFEST.md) remain valid. No human artwork acceptance is inferred. Approved order: functional shell/physical hand → human in-game composition acceptance → art-proof acceptance and separately authorized integration.
- Previously task-created game/proof servers and review DB container were stopped at the user's request. No service is restarted by this mockup work; do not assume any database/server running. Use confirmed disposable DBs and serial mutating runners when future implementation needs them.

## Verification and next step

This increment changes documentation, static drawings and docs-only reproduction scripts, not application code. Offline DPR1 renders/visual inspection of all required cases passed, as did deterministic regeneration, seven-SVG XML/unique-ID/local-reference, PNG-dimension, local-link/fence, separate script Prettier and `git diff --check` checks. Four-player closed/chat-open table/hand crop was pixel-identical (static mockup evidence only). Independent read-only review found **no issues**; the parent subsequently normalized illustrative counts/round labels and regenerated unchanged geometry. Details are in the mockup README. Modern Web Guidance dialog/accessibility was consulted for native modal and visible native-control focus boundaries; no UI APIs/dependencies were implemented. No runtime TDD/check/browser-game/DB gate, human layout acceptance or Stage11 completion is claimed; existing evidence is not a fresh pass here.

**Next:** present/approve these actual images and their bounded physical-hand/input/panel scope. Only after approval implement one functional shell increment using current provisional art, with test-first browser regressions and required gates/review. Do not implement from the old text-only layout, integrate final assets, begin Stage11a/12 or repeat completed investigations automatically.
