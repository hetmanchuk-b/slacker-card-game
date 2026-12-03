# Penky — fresh-session handoff

## Objective / publication

Continue Stage11's existing playable, coherent multiplayer MVP one bounded increment at a time under `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05) and [completion gates](docs/stages/completion-gates.md).

**MVP-02c implementation `0057a20` is committed and pushed to `origin/main`.** This refresh is documentation only. No unfinished MVP-02c code remains. Unrelated user work in `.pi/prompts/usage-limit.md` remains staged/modified and was excluded from the implementation commit; preserve it untouched. Do not change `AGENTS.md`, `.pi/` or global configuration.

## Verified increment

[MVP-02c evidence](docs/evidence/stage-11-shell-wip/player-auth-client/README.md) owns exact behavior, durable screenshots/logs, TDD/review fixes and earlier failed/interrupted/fixture qualifications. [Browser access](docs/browser-client.md#named-player-access--mvp-02c), [guest/named access](docs/guest-access.md), [protocol](docs/protocol.md) and [transport](docs/transport.md) own current contracts.

- Minimal shell-styled registration/login/sign-out uses the existing strict HTTPS cookie routes. Accessible native forms accept any6–12 ASCII-digit PIN, including leading zeros/simple combinations, and normalized1–32-code-point names with preserved display casing. Forgotten PINs cannot be recovered in the MVP; the notice is explicit. No secret storage, automatic auth retry or automatic seat restoration.
- Guest upgrades and returning login preserve stable identity/seat/owner. Fresh refresh204 proves identity continuity before preserving original creation/first-start references;401 invalidates them before an identity can be established. Explicit sign-out clears obsolete references/views, not durable seats. Per-operation cancellation, generation fences and a nonsecret cross-tab marker clear private widgets/sockets/form drafts and prevent late callbacks or stuck busy state, including repeated idle boundaries.
- Public names are allowlisted only for actual projected participants; no credential/session rows enter payloads or deterministic game/history state. Plain-text labels retain guest seat numbering, constrain long names with ellipsis and expose full names in Controls/hover titles. No gameplay, schema, KDF, dependency or Chat change.

Completed gates on unchanged implementation: **62/62 browser**, **121/121 affected real HTTPS/PostgreSQL transport**, and `npm run check` with **586 Node passes/18 DB skips**, format/lint/types and both builds passing. DB skips are not DB verification; real transport ran separately. Unchanged server storage/KDF/migration evidence is reused from [MVP-02b](docs/evidence/stage-11-shell-wip/player-auth-server/README.md), not rerun. Current closure changed only docs/evidence and checked diff whitespace/local link targets; no unjustified repeat of completed gates.

Independent review found and settled pending-child busy lock, cookie-less registration retry retargeting, uncancelled pending login after cross-tab sign-out and repeated-boundary PIN retention, all fixed test-first. Final resumed changed-area review confirmed fixes/reference preservation/transport fixture barrier with **no remaining confirmed findings**; reviewer was read-only and ran no checks.

## Qualifications / next approved boundary

MVP-02c is **technically implemented, verified and reviewed**, not human usability/visual acceptance or Stage11 completion. Durable2/4/8 name layout captures use an explicit late-card wire fixture **after real DB/socket name assertions**; do not claim persisted gameplay coverage for those fixture scenarios. Long names intentionally ellipsize; human name-label/usability/coherence confirmation remains open. Physical devices/LAN HTTPS, broader certification, Chat restoration and account recovery remain excluded/deferred. Existing>500KB bundle warning (~1.073MB minified client) is unchanged; no optimization work is authorized.

**Stop here.** On the next authorized continuation, use the existing roadmap's **MVP-03a** boundary: verify compatibility of historical10-second penalty events/frames before changing the decision window to60seconds. Any necessary event/version/persistence evolution requires explicit approval before affected implementation. Do not implement MVP-03b/MVP-04/MVP-05, Stage11a or release automatically, and do not repeat completed identity investigations without regression evidence. Human authentication/name-label acceptance remains part of the later running-shell acceptance workflow.

Environment last verified during implementation: Node26.13.1/npm12.2.2; disposable PostgreSQL18.7 `penky-shell-test`, DB `penky_shell_test`, loopback127.0.0.1:55434. Container was running at the usage-limit checkpoint; this documentation/publication closure did not start/stop it or run application/DB/browser workloads. Anonymous volume retention means stop is not erasure. Reconfirm [disposal safety](docs/postgres.md) before further mutating runners; serialize them. No new unresolved product/architecture decision was identified for MVP-02c.
