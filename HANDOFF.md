# Penky — fresh-session handoff

## Objective and Git state

Continue **Stage11: the existing playable, coherent multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11 requirements](docs/stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05), [D014 approvals](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) and [completion gates](docs/stages/completion-gates.md).

**Implementation checkpoint `2cd59eb` is committed and pushed to `origin/main`.** At this refresh, upstream and `main` were equal and the working tree was clean. No unfinished code or uncommitted implementation needs preserving. This update changes only the handoff; stage/roadmap status is unchanged. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

**MVP-01 automatic match entry** and **MVP-02b durable server name/PIN authentication** are implemented and reviewed. [Server evidence](docs/evidence/stage-11-shell-wip/player-auth-server/README.md) owns exact contracts, TDD, checks and qualifications; [guest/named access](docs/guest-access.md#named-authentication--implemented-server-boundary), [protocol](docs/protocol.md), [transport](docs/transport.md) and [PostgreSQL](docs/postgres.md) own implementation guarantees.

- `/api/player/register` and `/api/player/login` accept only `{name,pin}`; empty204 plus secure HttpOnly cookie follows commit/final authorization. Guest APIs remain compatible.
- Names retain NFC display casing and1–32 code points; PostgreSQL18 Unicode-folded generated keys enforce case-insensitive uniqueness. Any6–12 ASCII-digit PIN is accepted, including leading zeros/repeats/sequences; no complexity/denylist.
- Asynchronous salted scrypt, two-job admission, durable five-failure/15-minute windows, bounded unknown-name buckets and IP limits protect authentication. One active credential rotates without changing stable identity, seats or ownership; obsolete sockets/pending private work are invalidated. Switching active identities requires explicit sign-out; no merging/adoption/recovery features.
- Review's backward-time rotation defect was reproduced and fixed test-first; follow-up found no remaining code issues. Contract-review status omissions were corrected.

Final implementation checks: **232 PostgreSQL passes/2 optional capacity skips**, **24 browser compatibility passes**, and `npm run check` with **582 Node passes/18 DB skips**, types/lint/format and both builds passing. DB skips are not DB verification; the real gate ran separately. The unchanged>500KB client chunk warning remains. Reviewers ran no checks themselves.

[Automatic-entry evidence](docs/evidence/stage-11-shell-wip/automatic-entry/README.md) retains its earlier94/106 plus focused12/12 browser qualification—not a clean106-case gate. Reuse other unchanged evidence within its recorded limits. Face appearance/reported flicker remain accepted absent regression evidence; Chat stays excluded.

## Exact next step — MVP-02c

Implement **only simple accessible registration/login UI and public table-seat names**, using the approved server contracts and existing client/state/projection seams. Preserve display casing, Unicode limits, leading zeros, all allowed PINs, secure cookies, stable membership, reconnect and explicit sign-out. Clear stale private views/interactions and obsolete identity-bound retries safely; never silently merge or retarget. Clearly state: **forgotten PINs cannot be recovered in the MVP**.

No MVP-02c code or failing test has been written. This interrupted continuation only loaded requirements and searched modern-web guidance. Results included `forms`, `autofill-sign-up-form` and `autofill-sign-in-form`; guides still need retrieval before UI edits. Inspect relevant client/projection implementations progressively through [docs/INDEX](docs/INDEX.md), use required TDD, real named-browser/HTTPS/DB checks, focused independent review, affected documentation and publication; then stop.

## Blockers, remaining scope and environment

No new blocker or unresolved policy is identified. Stop for approval if implementation requires a significant unapproved contract/architecture departure. MVP-02c forms, table-name projection, no-recovery copy and human acceptance remain unimplemented. Subsequent MVP-03 penalty changes, MVP-04 public placement, MVP-05 wood and R4/R7 acceptance remain separate; do not start them automatically. Stage11a, physical-device/LAN HTTPS and nonessential expansion stay deferred.

Previously verified Node26.13.1/npm12.2.2; disposable PostgreSQL18 `penky-shell-test`, DB `penky_shell_test`, loopback127.0.0.1:55434. Final implementation stop was **exited(0)**; not rechecked here. Anonymous volume retention means stop is not erasure. Reconfirm [disposal safety](docs/postgres.md), use serial mutating runners and keep development loopback-only. No application/browser/DB checks were newly run for this refresh.
