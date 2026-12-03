# MVP-02c human-acceptance corrections

The user rejected the initial MVP-02c authentication experience after manual testing. This bounded follow-up supersedes its disclosure/guest-first presentation, **not** approved naming/PIN/session/seat policies or earlier qualified server/public-name evidence. **Human acceptance is approved:** the user explicitly accepted MVP-02c's corrected authentication flows and visual presentation at implementation `613a474`. This supersedes the pending recheck, not earlier investigation/test qualifications. The initial UI remains rejected; whole-shell/Stage11 acceptance is not implied. The user instructed **do not continue yet**; MVP-03a is not started.

## Registration reproduction and correction

Investigation used the actual `src/dev/cli.ts` launcher at `https://127.0.0.1:5173`, real PostgreSQL18 and real wall time, with browser typing/clicks and no route/clock mocks. The generic browser tool rejected the public localhost fixture certificate; checks therefore used isolated Playwright Chromium contexts accepting **only that test context's** certificate errors. Upstream TLS verification and OS trust were not changed.

- **Fresh registration succeeded before edits:** guest refresh401 → registration204. The reported failure could not be reproduced universally in a clean context; do not claim a new PIN/KDF/SQL defect or infer the exact state of the user's browser.
- **A concrete retained-session failure was reproduced:** after registration, the browser still held a registered credential while the UI offered registration again. Registering a different name produced refresh204 → registration409 with vague conflict feedback. The server correctly refused identity rebinding; the UI had neither registered-session detection nor a proper authenticated entry transition. Guest refresh204 proves only a valid internal guest, not a registered player. This is the confirmed failure case corrected here.
- A failing regression first demonstrated missing registered-cookie restoration. A minimal empty-body cookie-authenticated POST `/api/player/session` now returns only200`{name}` for the current live registered identity,401 for absent/unregistered/unusable credentials, or fixed failures. It does not issue/rotate/refresh a credential, extend expiry, join/create a lobby or reveal session/credential rows. Existing TLS/Origin/no-store/nosniff/direct-IP bounds apply. Registration/login contracts and storage/KDF/schema are unchanged.
- Entry waits for that read-only proof before showing lobby controls. Fresh registration/login automatically enters the lobby interface after cookie proof; reload with a registered cookie also restores that interface. Missing/failed proof shows authentication instead. Membership restoration/acceptance/start still require their existing explicit actions. No cached name or browser flag grants entry authority, and server authorization remains decisive.
- A separate red→green regression exposed possible guest substitution after a registered session was revoked while lobby UI remained open. Normal App creation now sets `allowGuestIssuance:false`; create/join auth failure clears private widgets and returns to Sign in rather than issuing a replacement guest. Existing internal guest APIs/client defaults and legacy guest-to-name upgrade remain supported.

## Dedicated entry UI

The `<details>` auth interface is removed. A centered, responsive walnut-toned screen uses Penky's existing serif wordmark, restrained cream/honey palette, clear Sign in/Create account modes, inline validation and visible loading/error/submission states. Lobby create/join/guest-consent controls are absent before registered authentication. Signed-in sign-out remains available before a lobby and in Room; explicit sign-out from the entry screen also supports account-switch/error recovery without weakening identity policy.

Registration requires **Confirm PIN** to match the original exactly. Login has no confirmation. Both accept any6–12 ASCII digits, including repeated/sequential values and leading zeros; the confirmation never enters HTTP payloads, storage or retries. The original name/PIN-only request remains strict. Trailing eye buttons sit inside each input wrapper, use native keyboard activation, descriptive Show/Hide labels and `aria-pressed`; toggling never submits or changes the PIN value. Validation runs on submit, clears relevant feedback on edit, links inline text with `aria-describedby`/`aria-invalid` and focuses the first invalid field. Mode/identity boundaries clear secret fields. The no-forgotten-PIN-recovery notice remains visible.

Fresh session checks are generation-fenced, including delayed bootstrap proof after cross-tab sign-out. Existing per-operation cancellation/private-view/retry/draft clearing remains. Account switching still requires explicit sign-out; there is no rename, merge, seat adoption, recovery or account-management feature.

## Actual running-browser evidence

[live-browser.json](live-browser.json) records safe route/status metadata from a second actual-launcher browser run after the corrections. It verifies fresh registration with000000, automatic lobby entry, owner room creation, sign-out, case-insensitive sign-in, restoration of the **same seat and owner**, and lobby connection. No private IDs, cookies, PINs or entered names are archived in that log. This complements—not replaces—the repeatable regression gates.

Screenshots of empty fields from that running launcher, for human acceptance:

| Mode | Desktop1440×1000 | Narrow360×800 emulation |
| --- | --- | --- |
| Sign in | [sign-in-desktop.png](sign-in-desktop.png) | [sign-in-narrow.png](sign-in-narrow.png) |
| Create account | [create-account-desktop.png](create-account-desktop.png) | [create-account-narrow.png](create-account-narrow.png) |

Captures were inspected for hierarchy, spacing, inline eye placement, reachable primary action and absence of exposed lobby controls. They do not establish physical-device/screen-reader compatibility or human visual approval.

## Verification and review

Environment: Node26.13.1/npm12.2.2, confirmed disposable `penky-shell-test` PostgreSQL18.7 / `penky_shell_test`, loopback127.0.0.1:55434. Fixture credentials/binding/database identity and no competing clients were reconfirmed before workloads. Mutating runners were serial. The standalone development launcher/browser was stopped before final gates. No unrelated full storage/KDF suite or performance campaign was repeated.

| Final gate | Actual result |
| --- | --- |
| Relevant browser batch,15 suites | **95/95 passed**,10.1minutes; [browser.log](browser.log). Includes all17 auth/entry cases, adapted lobby/agreement/connection/chat/successor coverage, shell accessibility, table2–8/resources/continuity |
| Affected real HTTPS/PostgreSQL transport | **121/121 passed**,179seconds, no skips; [transport.log](transport.log). Session-check method/Origin/body/cookie/redaction cases additionally run against real HTTPS/DB in the entry browser suite |
| `npm run check` | **587 Node passes/18 DB skips**, format/lint/types and server/client builds passed; [check.log](check.log). DB skips are not DB verification; real transport ran separately. Existing>500KB bundle warning remains (~1.076MB minified client) |

Test-first regressions cover retained registered entry, mismatched confirmation/leading zeros/automatic lobby transition and revoked-session no-guest substitution. Existing auth tests retain2/4/8 real public names before explicit wire card scenarios, old live-socket clearing, reconnect, Unicode32-code-point validation, narrow200% text/keyboard, pending child/create/login cancellation, repeated draft clearing, legacy guest owner upgrade and lost committed reply restoration. New cases cover exact name-only cookie proof, read-only/no-store behavior, Origin/method/body rejection, keyboard eye controls and delayed initial proof fencing. Shared non-auth fixtures register via **public HTTPS APIs**, not trusted seat injection or a UI bypass; named auth UI is exercised separately. Existing45 browser declarations across eight entry-dependent specs were preserved, not skipped or removed.

Independent read-only review inspected affected auth/session/PIN/identity behavior and adapted recovery/privacy assertions and found **no confirmed issues**. The reviewer ran no checks. Final bounded follow-up also confirmed the1–2 read-only StrictMode helper, six-seat fixture clock pacing, endpoint documentation and reproduction qualifications, with no issues; recorded logs supported the reported gate counts. A bounded worker edited only eight disjoint browser specs; the parent inspected/integrated changes and owned every executed gate.

### Earlier failures retained

- First broad batch **89/95**. Five fixtures assumed a single initial session request; development StrictMode performs two read-only mount probes. Assertions now require only one or two session reads, with no automatic credential/lobby mutation or unbounded polling. All no-replacement/ownership/retry assertions remain.
- The sixth failure was a repeatable six-seat wire-fixture timeout, with cleanup obscuring the initial missing-seat failure. A bounded real-browser probe observed **HTTP429 on `/api/guest/session/refresh`**: the frozen direct-IP60/minute window was exhausted by registered bootstrap plus the fixture's reload/restore phase. The fixture now advances its existing injected auth wall by60001ms before that separate phase; production limits, membership restores, game state and cancellation assertions are unchanged. A focused rerun passed, then the complete95/95 gate passed. No generic browser instability or production capacity fix is claimed.
- Initial TypeScript exact-optional-field errors were corrected before the passing repository gate. Intentional graphics-failure cases and proxy teardown still emit renderer/socket diagnostics; these are not failed final cases.

Prior [initial MVP-02c](../README.md) and [MVP-02b server](../../player-auth-server/README.md) reports retain their own limits and failed/interrupted runs. Do not reinterpret their initial UI screenshots or counts as approval of the redesigned screen. The user's subsequent explicit acceptance applies to the corrected MVP-02c flows/presentation, not to the original UI or whole Stage11. Stop after recording acceptance; no MVP-03a advancement is authorized.
