# Penky — implementation roadmap

**Owner:** current stage status, dependency order and approval gates. Detailed contracts belong to linked specifications; this roadmap does not authorize unresolved behavior. See [HANDOFF](HANDOFF.md) and [documentation index](docs/INDEX.md).

## Product boundary — playable MVP

The approved immediate goal is a visually coherent online game: real players create a room, join friends, finish a match, recover from ordinary interruptions and start another match. Keep implemented revision1.3 results and guest authentication. **Stage11a, its entire minigame and associated revision1.4 result changes are post-MVP, not release prerequisites.** Physical-device testing/private-LAN HTTPS, comprehensive cross-browser/expanded accessibility certification, speculative optimization, extra fleet stress and nonessential effects are deferred. Preserve all existing working functionality and tests.

The user approved the additional reductions and remaining order: final-art replacement is not mandatory **if existing assets achieve an acceptable result**; optional polish and new exhaustive campaigns are deferred absent a concrete MVP blocker. **Readable cards, coherent styling, natural-looking wood and immersive game-like presentation remain MVP acceptance requirements**, not optional improvements. This does not accept current visuals, authorize unapproved final-asset integration or waive security, privacy, replay, recovery, practical accessibility or critical integration gates.

## Current status

Stages **1–10 are complete within their documented acceptance boundaries**. [Stage10 acceptance](docs/stage-10-acceptance.md) owns verified mixed-match, capacity and operational limits. Room creation/join, procedures, results, reconnect, rollback and successor matches already exist; do not rebuild them. [Browser contract/evidence](docs/browser-client.md#stage-915--current-results-and-successor) records successor behavior and retry limits.

**Stage11.1–11.10 are scoped complete**, including static/input/motion foundations; [11.10 acceptance](docs/stage-11-10-acceptance.md) links earlier reports. The fullscreen shell, physical hand, stable camera, HUD, panels and HTML fallback are implemented but whole-shell/human acceptance remains incomplete. R1/R2 corrections and later R3a fixes have bounded verification, not full stage acceptance. Existing [R2 reconciliation](docs/evidence/stage-11-shell-wip/r2-acceptance.md), [bootstrap readiness](docs/evidence/stage-11-shell-wip/wait-boundary/README.md), [compact keyboard](docs/evidence/stage-11-shell-wip/keyboard-compact/README.md), [reflow](docs/evidence/stage-11-shell-wip/reduced-height/README.md), [action-mask](docs/evidence/stage-11-shell-wip/action-masks/README.md) and [panel accessibility](docs/evidence/stage-11-shell-wip/panel-accessibility/README.md) evidence must be reused with their failed-run/fixture qualifications. One VF02 flicker cause is fixed; broader user recheck is pending. Variant A proof exists and awaits approval; no new art production is needed for planning.

| Stage | Status / dependency |
| --- | --- |
| 1–5 — Engine/rules | Complete; [historical stage record](docs/archive/implementation-history.md) |
| 6–7 — Runtime/persistence | Complete; [runtime](docs/runtime.md), [history](docs/history.md), [PostgreSQL](docs/postgres.md) |
| 8–10 — Online client/bots | Scoped complete; [transport](docs/transport.md), [browser](docs/browser-client.md), Stage10 acceptance |
| 11 — Existing game shell | Active; finish player-visible usability and critical regression acceptance, not redesign. Depends on10 |
| 11a — Results/minigame | **Post-MVP; not a dependency of11 exit or12 MVP release.** [Specification retained](docs/stages/stage-11a.md), unresolved mechanics still gated |
| 12 — Release | [MVP release gates and separate post-MVP hardening](docs/stages/stage-12.md); release depends on11 MVP acceptance, not11a |

## Remaining work by priority

**MVP blockers / required acceptance (not all are confirmed defects):** remaining disruptive flicker if reproduced; unreadable public cards/state or inaccessible essential controls; unusable create/join/results/next-match flows; missing whole-shell critical browser/real-DB regression evidence; secure basic deployment and recovery verification; real manual multiplayer acceptance. Any known critical privacy/security/state-integrity/recovery regression blocks release.

**Required player-experience baseline:** coherent styling, natural-looking wood, immersive presentation, comfortable/intuitive card interaction, clear readable state/HUD/procedures/results, simple lobby flow and practical responsive behavior. **Important improvements beyond that baseline** may wait for player feedback; cosmetic perfection alone does not block release. Keep [VF01–VF07](docs/stages/stage-11.md#visual-feedback-backlog) tracked; VF05 auth is deferred.

**Post-MVP:** Stage11a/revision1.4 results; username/PIN identity; native-device/LAN setup; comprehensive certification; capacity expansion, speculative optimization, optional effects. Mandatory final-art replacement and exhaustive new test campaigns are also approved deferrals; the required visual/playability baseline above is not deferred.

## Ordered remaining increments — approved; execute one at a time

1. **Bounded shell acceptance triage (R3a/R3b):** technical triage completed in the [MVP triage report](docs/evidence/stage-11-shell-wip/mvp-triage/README.md):7 existing Chromium cases plus2 real room-entry probes passed; durable2/4/8-seat, desktop/narrow, large-hand and panel captures retained. Public-card readability remains a concrete defect; pre-game coherence and wood quality remain acceptance gaps. Broader VF02/user visual confirmation remains pending, not closed by this batch. No runtime code changed; stop after this increment.
2. **Small playability fixes:** [VF07 public-card correction](docs/evidence/stage-11-shell-wip/public-readability/README.md) is technically verified/reviewed within its bounded scope: public faces are72–84px wide, stack label tracks the pile, affected motion geometry follows it; human confirmation remains pending. [VF03/VF06 room-shell correction](docs/evidence/stage-11-shell-wip/room-shell/README.md) is now technically verified/reviewed: viewport entry/room workspace, mounted disclosures/panels, retained drafts, visible recovery warning and explicit create/join/accept/start without identity changes. Latest broad batch58/59 followed by final2/2 real successor tests remains qualified, not a clean full-shell gate. Next: bounded R3b wood/coherence review and outstanding human room/card/flicker feedback. Prioritize remaining flicker if concrete contradictory evidence arrives, then clear HUD/procedures/results and natural interaction/wood baseline. Separate rule/contract/architecture changes still need approval.
3. **Coherent shell closure (R4/R7):** human running-game review, focused independent review, fresh repository and applicable critical browser/HTTPS–PostgreSQL gates. Reuse unchanged evidence, retain all tests, and record cosmetic backlog separately. No mandatory final-art replacement; the required visual baseline still needs running-game human acceptance.
4. **Secure basic deployment (12-MVP):** smallest sufficient production startup/configuration, TLS, credentials/origin controls, migrations, restricted/redacted storage/logs, backups/restore, health and graceful restart/recovery. Inspect existing seams first; no speculative infrastructure.
5. **Release acceptance:** real manual multiplayer match plus interruption/rejoin and another match on the intended deployment; exercise procedures/intended violations/bots/rollback in a bounded session or targeted follow-ups. Resolve critical findings, record the [MVP checklist](docs/stages/completion-gates.md), publish only on explicit release approval.

The latest continuation completes the next approved increment: VF03/VF06 pre-game room/create/join coherence. **Stop after its verification/review/publication; do not begin wood/art/deployment work in the same task.** Next is bounded R3b running-game wood/coherence and human feedback review; make only concrete needed corrections at existing seams, and retain separate final-asset integration approval. Human VF02/VF07/room and overall visual-baseline confirmation remain outstanding; no next stage starts automatically.

## Execution and completion

Follow [AGENTS.md](AGENTS.md): preserve authority/privacy/durability, test-first for regressions, one bounded increment, explicit contract-change approval. [Shared completion gates](docs/stages/completion-gates.md) define MVP versus deferred obligations. Unit tests/builds do not prove browser/network/DB/manual acceptance. Real DB runners require confirmed disposable storage and run serially. Commit/push verified related changes; preserve unrelated work. Never convert scoped prior passes into current universal certification.
