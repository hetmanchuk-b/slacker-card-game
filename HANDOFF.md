# Penky — fresh-session handoff

## Current boundary / publication

**MVP-02c human-acceptance correction `613a474` is committed and pushed to `origin/main`.** The initial UI (`0057a20`) was rejected by manual review; this follow-up is technically verified/reviewed, **not human-accepted**. This refresh changes only the checkpoint. No unfinished implementation remains. Unrelated `.pi/prompts/usage-limit.md` remains staged/modified and excluded from publication; preserve it untouched. Keep `AGENTS.md`, `.pi/` and global configuration unchanged.

Follow the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11 acceptance correction](docs/stages/stage-11.md#mvp-02c-human-acceptance-correction), [completion gates](docs/stages/completion-gates.md) and approved identity policies. **Stop before MVP-03a.**

## What changed

The [follow-up evidence report](docs/evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns exact investigation, screenshots/logs, TDD, review and failed-run qualifications. [Browser access](docs/browser-client.md#named-player-access--mvp-02c), [protocol](docs/protocol.md), [transport](docs/transport.md) and [guest/named access](docs/guest-access.md) own current contracts.

- Dedicated centered warm Penky Sign in/Create account screen replaces auth `<details>`. Lobby create/join controls stay absent until registered-cookie proof. Registration/login automatically opens lobby UI; membership restore/accept/start remain explicit. Reload with a live registered cookie restores the correct entry screen rather than offering identity rebinding.
- Registration-only Confirm PIN must match exactly; no confirmation field during login. Any6–12 ASCII digits, simple combinations and leading zeros remain valid. Keyboard-labeled trailing eye controls sit inside PIN fields. Linked submit-time validation, loading/error states, secret clearing and no-forgotten-PIN-recovery notice remain accessible.
- Minimal empty POST `/api/player/session` returns only200`{name}` for a live registered cookie,401 for guest/missing/unusable credentials, or fixed errors. It is non-refreshing and creates/rotates/renews nothing. Existing TLS/Origin/no-store/IP bounds remain. No session/seat/owner/verifier records are returned; no schema/KDF/gameplay change.
- Normal App creation explicitly disallows guest issuance after credential loss; join does not offer new-guest consent. Auth failure returns to Sign in without guest substitution. Existing internal guest APIs/default client seams and legacy guest-to-name seat/owner upgrades remain supported. Generation/cancellation/cross-tab/retry/private-view guarantees are retained.

## Registration investigation / actual running browser

Using the actual CLI launcher, real DB/wall clock and browser typing/clicks: **clean registration already returned204 before edits**. The user's exact fresh-registration failure was not universally reproduced. A retained registered cookie **did** reproduce a failure: old UI offered another registration, the server correctly rejected rebinding with409, and feedback/state were ambiguous. The registered-entry correction fixes that confirmed case without weakening conflict policy; do not invent a PIN/KDF/SQL defect or claim knowledge of the user's original browser state.

A second actual-launcher browser run (no route/clock mocks) verified registration with000000, automatic lobby entry, room creation, sign-out, case-insensitive login, **same seat/owner restoration** and lobby connection. Safe route/status metadata and desktop/narrow screenshots of both modes are in the evidence report. Isolated Playwright contexts accepted the known localhost fixture certificate after the generic browser tool rejected it; upstream/OS TLS trust was not weakened.

## Executed verification / review

- **Final95/95 browser**,15 relevant suites,10.1minutes; all17 auth/entry cases plus adapted lobby/agreement/connection/chat/successor, shell accessibility and table2–8/resources/continuity coverage.
- **Final121/121 real HTTPS/PostgreSQL transport**,179seconds, no skips. New name-only proof boundary/Origin/body/method/no-store/late-proof cases also ran against real HTTPS/DB in the entry suite.
- **Final `npm run check`:587 Node passes/18 DB skips**, format/lint/types and both builds passed. DB skips are not DB verification; real transport ran separately. Unchanged full storage/KDF evidence is reused, not rerun. Existing>500KB bundle warning remains (~1.076MB minified); no optimization authorized.
- Initial broad batch89/95: five fixtures incorrectly expected one session read despite development StrictMode's two mount probes; bounded1–2 read-only checks now still forbid auth/lobby mutations/polling. The sixth was a reproducible six-seat fixture HTTP429 on refresh, proved by a bounded live-browser probe: registered bootstrap plus reload/restore exhausted the frozen60/minute direct-IP window. The existing injected auth wall now advances60001ms before that separate wire-fixture phase; production limits/restore/assertions are unchanged. Focused then complete95/95 passed. Preserve these qualifications; do not call it generic browser instability.
- Independent read-only review found no issues in auth/session/PIN/identity behavior and adapted safety coverage. Final bounded review confirmed fixture pacing/read-count limits, endpoint docs and reproduction qualifications; recorded logs supported final gate counts. Reviewers ran no checks. A bounded worker edited eight disjoint specs, preserving45 declarations; parent inspected/integrated and ran all gates serially.

## Exact next action / risks

**Request human recheck of registration/sign-in and the two redesigned modes using the retained screenshots.** Authentication UI usability/visual acceptance, long-name label presentation and whole-shell acceptance remain open; do not mark MVP-02c or Stage11 human-accepted. If the user's original fresh-registration failure persists, obtain its exact steps/session/error and investigate that evidence rather than reopening settled storage/KDF work speculatively.

Do not start MVP-03a automatically. On a separately authorized continuation, its existing historical10-second penalty replay/frame compatibility and event/version/persistence approval gate still applies before any60-second change. MVP-03b–05, Stage11a and release remain separate. Chat restoration, account recovery, physical-device/LAN HTTPS and broader certification remain excluded/deferred.

Environment: Node26.13.1/npm12.2.2; confirmed disposable PostgreSQL18.7 `penky-shell-test` / `penky_shell_test`, loopback127.0.0.1:55434. Actual launcher/browser contexts were closed; DB clients were0 before stopping the container after final gates, restoring its initial stopped state. Anonymous volume retention means stop is not erasure. Reconfirm [disposal safety](docs/postgres.md) before further mutating runners; serialize workloads.
