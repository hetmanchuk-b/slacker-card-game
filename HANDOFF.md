# Penky — fresh-session handoff

## Accepted checkpoint / stop boundary

**Human acceptance for MVP-02c is approved.** The user explicitly accepted the corrected authentication flows and visual presentation at implementation `613a474`, superseding the pending human recheck. The initial UI (`0057a20`) remains historically rejected; the correction and preceding checkpoint `2ef406a` are committed and pushed to `origin/main`. This checkpoint records acceptance only—no code, policy or verification-evidence changes.

**Do not continue yet.** No MVP-03a, other stage or additional implementation is authorized. MVP-02 is closed within its documented technical/human scope; whole-shell/Stage11 acceptance, MVP-03–05 and release gates remain separate. On a future explicit continuation, consult the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md#mvp-02c-human-acceptance-correction) and [completion gates](docs/stages/completion-gates.md); do not start their next work automatically.

Unrelated `.pi/prompts/usage-limit.md` remains staged/modified and excluded from these documentation changes. Preserve it untouched; keep `AGENTS.md`, `.pi/` and global configuration unchanged.

## Implemented and accepted scope

The [acceptance/evidence report](docs/evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns actual launcher investigation, both-mode desktop/narrow screenshots, gates, review and failed-run qualifications. [Browser access](docs/browser-client.md#named-player-access--mvp-02c), [protocol](docs/protocol.md), [transport](docs/transport.md) and [guest/named access](docs/guest-access.md) own implementation contracts.

Dedicated registered-first Sign in/Create account entry replaces auth disclosures/pre-auth lobby controls. Successful cookie proof/auth automatically shows lobby UI, not an assumed membership. Registration requires matching Confirm PIN; keyboard-accessible trailing eye controls, any6–12 ASCII-digit PIN/leading zeros, Unicode names, explicit sign-out and no-forgotten-PIN-recovery notice remain. The minimal name-only session check is non-refreshing; normal App never substitutes a guest after credential loss. Internal guest migration, stable identity/seat/owner, retry/cancellation/cross-tab/private-view/reconnect guarantees remain intact.

## Preserved verification / qualifications

Last implementation gates: **95/95 browser**, **121/121 real HTTPS/PostgreSQL transport**, and **`npm run check`:587 Node passes/18 DB skips**, format/lint/types and both builds passing. DB skips are not DB verification. Independent read-only review found no issues; reviewers ran no checks. No tests, browser/DB workloads or new implementation review were repeated for this documentation-only acceptance record.

Preserve the report's initial89/95 fixture failures, bounded StrictMode read counts, confirmed six-seat HTTP429/frozen-window pacing correction, real-versus-wire-fixture limits and prior server evidence. Clean registration already returned204 during investigation; a retained registered-cookie rebinding offer reproduced409 and drove the entry-state correction. Acceptance does not rewrite that evidence or imply a universal fresh-registration defect. Investigate again only on concrete new regression evidence.

Existing>500KB bundle warning (~1.076MB minified), physical-device/LAN HTTPS and broader certification remain qualified/deferred; Chat restoration/account recovery remain excluded. MVP-03a's historical10-second replay/frame compatibility and any event/version/persistence approval gate are unchanged, not authorized work now.

Environment last verified: Node26.13.1/npm12.2.2; disposable PostgreSQL18.7 `penky-shell-test` / `penky_shell_test`, loopback127.0.0.1:55434. Launcher/browser contexts were closed and container stopped (`Exited(0)`) after the implementation gates. This acceptance recording did not change environment state. Anonymous volume retention means stop is not erasure; reconfirm [disposal safety](docs/postgres.md) and serialize workloads before any future mutating runner.
