# Penky — implementation roadmap

**Owner:** current stage status, dependency order and approval gates. Detailed contracts belong to linked specifications; this roadmap does not authorize unresolved behavior. See [HANDOFF](HANDOFF.md) and [documentation index](docs/INDEX.md).

## Product boundary — playable MVP

The approved immediate goal is a visually coherent online game: real players create a room, join friends, finish a match, recover from ordinary interruptions and start another match. Keep implemented revision1.3 results and guest authentication. **Stage11a, its entire minigame and associated revision1.4 result changes are post-MVP, not release prerequisites.** Physical-device testing/private-LAN HTTPS, comprehensive cross-browser/expanded accessibility certification, speculative optimization, extra fleet stress and nonessential effects are deferred. Preserve all existing working functionality and tests.

Additional scope reductions proposed for approval: accept coherent provisional artwork if readable and approved in the running game; defer mandatory replacement with final Variant A assets and optional dimensional polish; reuse valid scenario/adversarial/capacity evidence instead of requiring new exhaustive campaigns. These proposals do not waive security, privacy, replay, recovery, practical accessibility or critical integration gates. [Stage11](docs/stages/stage-11.md) and [Stage12](docs/stages/stage-12.md) distinguish these proposals from approved reductions.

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

**Important improvements:** coherent wooden atmosphere, HUD/procedure/result clarity, lobby friendliness, natural card interaction and practical responsive behavior. Fix concrete playability failures first; cosmetic imperfections alone do not block release. Keep [VF01–VF07](docs/stages/stage-11.md#visual-feedback-backlog) tracked; VF05 auth is deferred.

**Post-MVP:** Stage11a/revision1.4 results; username/PIN identity; native-device/LAN setup; comprehensive certification; capacity expansion, speculative optimization, optional effects. Final-art replacement and exhaustive new test campaigns are proposed additional deferrals, pending approval.

## Ordered remaining increments — proposed for approval

1. **Bounded shell acceptance triage (R3a/R3b):** inspect existing coverage and collect running-game observations at2/4/8 seats, desktop/narrow, large hand and open panels; obtain VF02 recheck. Identify only concrete missing acceptance or player-blocking defects. Do not repeat established hand/history/bootstrap investigations without contradictory evidence.
2. **Small playability fixes:** one observed issue at a time: flicker/stability and readable public cards first, then create/join/fullscreen continuity, clear HUD/procedures/results and natural interactions. Reuse current shell, wood/art and command seams. Separate rule/contract/architecture changes still need approval.
3. **Coherent shell closure (R4/R7):** human running-game review, focused independent review, fresh repository and applicable critical browser/HTTPS–PostgreSQL gates. Reuse unchanged evidence, retain all tests, and record cosmetic backlog separately. No mandatory final-art pass under the proposed reduction.
4. **Secure basic deployment (12-MVP):** smallest sufficient production startup/configuration, TLS, credentials/origin controls, migrations, restricted/redacted storage/logs, backups/restore, health and graceful restart/recovery. Inspect existing seams first; no speculative infrastructure.
5. **Release acceptance:** real manual multiplayer match plus interruption/rejoin and another match on the intended deployment; exercise procedures/intended violations/bots/rollback in a bounded session or targeted follow-ups. Resolve critical findings, record the [MVP checklist](docs/stages/completion-gates.md), publish only on explicit release approval.

This update is planning/documentation only. **Stop for approval before increment1 or new feature implementation.** No next stage starts automatically.

## Execution and completion

Follow [AGENTS.md](AGENTS.md): preserve authority/privacy/durability, test-first for regressions, one bounded increment, explicit contract-change approval. [Shared completion gates](docs/stages/completion-gates.md) define MVP versus deferred obligations. Unit tests/builds do not prove browser/network/DB/manual acceptance. Real DB runners require confirmed disposable storage and run serially. Commit/push verified related changes; preserve unrelated work. Never convert scoped prior passes into current universal certification.
