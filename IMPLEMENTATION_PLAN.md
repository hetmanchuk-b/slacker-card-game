# Penky — implementation roadmap

**Owner:** current stage status, dependency order and approval gates. Detailed requirements belong to the linked stage specifications; this roadmap does not override game rules or authorize unresolved behavior. Use [HANDOFF.md](HANDOFF.md) for the replaceable session checkpoint and [docs/INDEX.md](docs/INDEX.md) for contracts and evidence.

## Current status

Stages **1–10 are complete within their documented acceptance boundaries**. Stage10.9 shipped in `d795539`; its [acceptance report](docs/stage-10-acceptance.md) owns executed gates and operational limits. The functional browser game and constrained bots work; polished Three.js, revision1.4 result/minigame changes and release hardening are **not implemented**.

The rules document is revision1.4, but executable repetition results still follow revision1.3. Do not infer that approval of the future rules implements or authorizes their unresolved mechanics. Stage9/10 Chromium automation is not manual usability, native-device, Firefox/Safari, unrestricted fleet capacity or release certification.

**Stage11.1–11.10 are complete within their bounded scope:** approved design, static table, raycast/native input and cosmetic pointer previews, then committed dealing/play/bottom-pickup/legal-stump-opening/penalty-transfer/discard motion and local rejected-play settling. [Table presentation](docs/table-presentation.md) owns the approved design; [11.10 acceptance](docs/stage-11-10-acceptance.md) owns current checks/review, qualifications and earlier evidence links. Small/occluded targets retain HTML alternatives; no server rules, privacy or command contract changed. Final artwork/polish and manual stage-exit acceptance remain pending. The user selected Variant A and approved bounded original-art proof production. The [complete 36-face/back/wood proof](docs/design/variant-a/REVIEW.md), with pre-production manifest/license, awaits human acceptance. The user subsequently approved scene-first shell direction and shell-before-art ordering with a physical scene-presented hand, minimal HUD and stable panel/camera composition. [Concrete desktop/mobile/panel/large-hand mockups and minimal scope](docs/design/game-shell-mockups/README.md) await approval before implementation. Next: approve those visuals/scope, then implement the functional shell using provisional art; final-art integration remains separately gated. Do not implement, integrate assets or start Stage11a automatically.

## Stage index

| Stage | Status / delivered scope | Detailed requirements and evidence |
| --- | --- | --- |
| 1 — Foundation | Complete: tooling, domain boundaries, rule/test map | [Completed-stage record](docs/archive/implementation-history.md#stage-1--foundation-and-executable-rule-map) |
| 2 — Engine/replay | Complete: deterministic atomic events, invariants, receipts | [Completed-stage record](docs/archive/implementation-history.md#stage-2--deterministic-events-and-replay-skeleton) |
| 3 — Dealing | Complete: two stump passes, reveal, deferred penalties, 2–8 seats | [Completed-stage record](docs/archive/implementation-history.md#stage-3--dealing-and-initial-trump-reveal) |
| 4 — Rounds/results | Complete: fixed N, pickups, stumps, exits, repetition | [Completed-stage record](docs/archive/implementation-history.md#stage-4--rounds-stumps-exits-and-results) |
| 5 — Procedures | Complete: scoped claims, votes, withdrawal, penalties | [Completed-stage record](docs/archive/implementation-history.md#stage-5--claims-voting-withdrawal-and-penalties) |
| 6 — Runtime | Complete: serialized clocks, suspension, replacement, recovery | [Runtime contract](docs/runtime.md); [record](docs/archive/implementation-history.md#stage-6--server-clock-pauses-and-connection-lifecycle) |
| 7 — Persistence | Complete: atomic durable history, branches, rollback, handoff | [History](docs/history.md), [PostgreSQL](docs/postgres.md); [record](docs/archive/implementation-history.md#stage-7--durable-history-branches-and-owner-rollback) |
| 8 — Transport | Complete for approved server scope: identity, privacy, commands, chat, agreements | [Transport contract](docs/transport.md); [record](docs/archive/implementation-history.md#stage-8--private-projections-and-multiplayer-transport) |
| 9 — Browser | Complete for approved automated Chromium matrix | [Browser contract](docs/browser-client.md); [record](docs/archive/implementation-history.md#stage-9--functional-browser-client) |
| 10 — Bots | Complete: permitted memory, fenced runner, conservative policies, genuine mixed-match acceptance | [Acceptance](docs/stage-10-acceptance.md); [record](docs/archive/implementation-history.md#stage-10--bot-with-constrained-observations) |
| 11 — Three.js | 11.1–11.10 bounded slices complete; final assets/polish and stage exit pending | [Stage requirements](docs/stages/stage-11.md), [presentation specification](docs/table-presentation.md) |
| 11a — Post-game minigame | Approved requirements partially resolved; implementation not authorized | [Full Stage11a specification](docs/stages/stage-11a.md) |
| 12 — Hardening/release | Planned, not started | [Full Stage12 specification](docs/stages/stage-12.md) |

## Dependencies and gates

Completed-stage dependency details and original exit criteria are retained in the historical record; they are not instructions to replay completed increments. Stages3/5's original claim-handler integration dependency was resolved, not waived. Milestones A–C are complete for their scoped acceptance; D/E remain future. [Shared milestones and the unchanged completion checklist](docs/stages/completion-gates.md) apply in addition to each stage's exit criteria.

- **Stage11:** depends on Stage10 and a complete functional client. Agree on visual direction and interaction details before final assets. All existing browser flows must remain valid; presentation must not invent rules, expose secrets or duplicate commands.
- **Stage11a:** depends on the functional online game and Stage11 for final 3D presentation. Resolve rules [§16.5](docs/game-rules.md#165-питання-до-реалізації) and the stage's remaining ordering, input/timing, disconnect, bot-control and rollback questions before affected implementation. Preserve already approved §16.6 parameters. Build functional interaction before final animation; gate the next match consistently.
- **Stage12:** depends on **both11 and11a**. Its specification retains full scenario/adversarial/recovery, deployment and manual-playtest obligations; passing earlier automated gates does not waive them.

## Execution and completion

Follow [AGENTS.md](AGENTS.md): one small dependency-ready increment, test-first for behavior/regressions, preserved authoritative contracts, explicit approval for rule/architecture/public-contract/persistence/dependency changes. Verify source interfaces/callers instead of assuming them. A plan is a progress tracker, not permission to invent unresolved rules.

Close only after full acceptance, focused independent review and relevant repository/real-integration gates; update owning documents, then commit/push verified related work. Report actual checks/skips/blockers. Unit tests/builds do not prove network/browser/database acceptance; fault injection requires a confirmed disposable DB.

Historical checkpoints, failed experiments and old gate counts live under [docs/archive/](docs/archive/README.md); current scoped evidence lives in [the coverage index](docs/rule-test-matrix.md) and named acceptance reports. Do not reopen completed investigations without concrete new regression evidence. **Stop after the agreed increment; do not start the next Stage11 slice automatically.**
