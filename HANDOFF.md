# Penky — fresh-session handoff

## Objective and current boundary

Finish the existing playable, coherent multiplayer MVP one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05), [D014](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [completion gates](docs/stages/completion-gates.md).

**MVP-02a minimal name/PIN policy is approved and complete.** This increment records the user's approval only; **stop before MVP-02b implementation**. Baseline `8a8b131` was clean and synchronized with `origin/main`. No source, test, migration, DTO, runtime or dependency changes are part of this checkpoint. Keep `AGENTS.md`, `.pi/` and global configuration untouched. Stage11/whole-shell human acceptance remain incomplete.

## Approved identity policy

[Guest access](docs/guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented) owns the full policy; D014 records approval:

- Names: trim/normalize NFC;1–32 Unicode code points; preserve original normalized casing for display. Use consistent Unicode normalization/case folding for registration/login and a separate **case-insensitive lookup key with database-enforced uniqueness**. Same key for per-name throttling; plain-text display only, no rename feature. Unregistered seats retain numbered labels.
- PINs: **any6–12 ASCII digits**, preserving leading zeros. No complexity rule or denylist; sequential/repeated/predictable values are allowed. Salted **asynchronous scrypt**, appropriate security parameters, constant-time verifier comparison and bounded hashing concurrency/work/memory. Never plaintext storage/logging, URL/browser storage or generic payloads.
- One active credential per stable identity. Successful login rotates the credential; rotation/revocation invalidates obsolete authenticated WebSockets and pending private work. Existing tabs sharing the current cookie use existing aggregate presence. Preserve player/session identity, seat assignment, ownership, restoration and reconnect.
- Explicit registration binds a valid guest cookie to that same stable identity. Lost/expired unregistered cookies cannot be reclaimed by name. Named players may log in after cookie expiry/revocation with a fresh credential for the same identity, never reactivating the old token. Explicit sign-out precedes switching identities; no silent overwrite, merge, seat adoption or ownership transfer.
- Durable per-canonical-name **5 failed attempts within15minutes with temporary cooldown**, plus IP/request/hash-concurrency limits and bounded unknown-name handling; generic login failures, no permanent lockout. Retain direct-peer IP trust, not forwarded-header trust.
- Clearly inform players that **forgotten PINs cannot be recovered in the MVP**. No email/OAuth/PIN-reset/recovery/profile/avatar/social/external-auth dependencies or extra account-management features.

Concrete canonical-fold/KDF settings, schema/DTO shape and bounded IP/counter/concurrency engineering details must be documented/tested during the next implementation increment, without inventing a new product policy or weakening approved guarantees. No future code or gates are claimed implemented by approval.

## Next authorized increment — MVP-02b (not started)

On a subsequent implementation authorization, build the smallest complete durable server registration/login at the existing `PostgresGuestAccess`, cookie/authentication and `pg`/SQL migration seams. Do not replace stable identity or game authority. Use TDD for canonical equivalence/DB uniqueness, all allowed PIN forms including leading zeros, secure hashing/concurrency, migration/identity continuity, token lifecycle/WebSocket invalidation, durable throttling, redaction, rollback/failure atomicity and fresh-process recovery. Real disposable PostgreSQL and relevant HTTPS/transport checks plus independent security review are required; retain practical browser/UI work for MVP-02c. Stop if a necessary architectural/public-contract/persistence departure exceeds the approved minimal extension.

Then follow MVP-02c names/UI, MVP-03a/b penalty-only60-second rule and centered overlay, MVP-04 stable public-card placement and MVP-05 natural wood, each separately verified/reviewed/published. Penalty event application still hard-codes10000ms: historical replay compatibility must be proven before changing it; all-answer completion already exists. No unrelated timer/mechanic changes.

## Retained implementation evidence and limits

Latest code remains **MVP-01 at `8a8b131`**: connected participants automatically enter a successful host-started match through existing authorized state-only delivery; manual resync is recovery-only. [Evidence](docs/evidence/stage-11-shell-wip/automatic-entry/README.md) owns TDD, review and every failed-run/fixture qualification: transport118/118; broad browser94 passed/4 failed/8 unrun, then focused12/12 after native-tab navigation correction; no clean106-case gate. Earlier timeout process cleanup and browser/worker crash root-cause limits remain recorded. Repository check579 Node passes/9 DB skips and both builds passed;>500KB bundle warning remains. Those are retained implementation checks, **not newly run for MVP-02a**.

Prior [penalty](docs/evidence/stage-11-shell-wip/penalty-hand/README.md), [Chat](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md), [faces](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md), [committed-table](docs/evidence/stage-11-shell-wip/committed-table/README.md) and [R2](docs/evidence/stage-11-shell-wip/r2-acceptance.md) evidence retains all partial-run/fixture/emulation limits. Face appearance/reported flicker remain accepted absent regression evidence; Chat stays excluded. Human room/penalty/interaction/wood/coherence acceptance and fresh applicable R4/R7 gates remain open. Stage11a/revision1.4 result changes, physical-device/private-LAN HTTPS, expanded certification and nonessential polish/optimization stay deferred. No automatic Stage12/deployment or back/wood-proof acceptance.

## Current verification and environment

Documentation checks passed: `git diff --check`,138 local link paths and30 heading/explicit-ID links across7 changed Markdown files. Focused independent read-only review confirmed policy fidelity and identified stale approval-gate wording in the roadmap/VF05 row; both were corrected to approved policy, pending implementation and next-authorized MVP-02b. Reviewer ran no tests/browser/DB checks. No application tests/builds/browser/DB runs were needed or performed because no executable behavior changed.

Previously recorded Node26.13.1/npm12.2.2; isolated disposable PostgreSQL18 `penky-shell-test`, loopback127.0.0.1:55434, DB `penky_shell_test`. Last explicit stop in MVP-01 succeeded: **exited(0)**; not restarted/rechecked here. Anonymous volume retention means stop does not erase data. Reconfirm [disposal safety](docs/postgres.md) before DB runners; serial mutating runners only. Development stays loopback-only.
