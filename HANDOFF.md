# Penky — fresh-session handoff

## Objective and publication boundary

Finish the existing playable, coherent multiplayer MVP one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05), [D014](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [completion gates](docs/stages/completion-gates.md).

**MVP-01 automatic match entry is implemented and technically verified.** This publication includes the implementation, evidence and checkpoint; its parent is `8672231`. The user approved the revised order and this increment only, with verification/review/commit/push and a stop. Keep `AGENTS.md`, `.pi/` and global configuration untouched. Stage11/whole-shell human acceptance remain incomplete.

## Implemented behavior

Already-connected participants automatically enter after a successful authoritative host start, without manual Resync Game or another confirmation. Pre-match sockets now keep the existing host observer after their fixed no-baseline reply; committed state-only baselines still pass fresh authentication/current-game/actual-roster checks and viewer projection. Manual resync remains recovery-only. Explicit acceptance/start, host successful-ack reconnect/resync, original-intent retry, cancellation/resource/receipt/reset guarantees remain.

Production change is confined to `src/server/transport.ts`; no client implementation, gameplay/protocol/schema/dependency change. Test setup awaits automatic baseline convergence instead of clicking now-hidden member resync controls. The eight-seat latency regression still separately exercises all seven explicit recovery resyncs, checks every viewer's version/Running and retains unchanged receipt limits. One native presence test now explicitly selects Controls in its new graphical tab; all presence/timer/handback assertions remain.

## Verification and qualifications

[MVP-01 evidence](docs/evidence/stage-11-shell-wip/automatic-entry/README.md) owns exact commands, red/green, failed runs, review and fixture boundaries:

- Real browser regression: missing nonowner game ID reproduced before fix, same test passed after fix.
- Full real HTTPS/Socket.IO/PostgreSQL transport suite: **118/118 passed,0 skips**, including2/4/8 automatic private state-only entry before any resync, duplicate/recovery behavior and a revoked pre-match subscriber receiving no state/action.
- Initial23-case browser selection timed out at300seconds with17 successes/3 case timeouts/incomplete remainder because the old helper still waited for hidden Resync controls. Remaining process tree was explicitly stopped; DB client count returned to0.
- After helper correction the eight-seat latency test passed. Broad106-case browser run finished **94 passed/4 failed/8 unrun**, near the caller's900-second timeout. One presence navigation timeout; one browser target crash and two worker exits3221225794. Runner was confirmed settled and DB clients0; crash root cause is not established. Do not claim a clean106-case gate.
- A focused API-debug run reproduced the presence test waiting on a new tab's hidden Disconnect control. Native Controls navigation fixed it without production changes. Final affected resource/stump/transfer/presence selection: **12/12 passed**, covering every failed/unrun broad slot. No clean all106 rerun was attempted.
- Final `npm run check`: formatting/lint/types, **579 Node passes/9 DB skips**, both builds passed. Real DB evidence is the transport/browser runs, not skipped Node suites. Unchanged chunk1065.27KB/gzip267.89KB retains>500KB warning.
- Focused independent implementation review and helper/navigation/documentation follow-up both found no issues. Reviewers ran no tests/DB/browser checks. `git diff --check`,187 local link paths and8 added heading links passed.

No standalone all-PostgreSQL/full-browser/full-manual-match/release gate or human visual acceptance was newly performed. Reuse unchanged [penalty](docs/evidence/stage-11-shell-wip/penalty-hand/README.md), [Chat](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md), [faces](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md), [committed-table](docs/evidence/stage-11-shell-wip/committed-table/README.md) and [R2](docs/evidence/stage-11-shell-wip/r2-acceptance.md) evidence with all prior failed/partial-run, real-versus-fixture and emulation qualifications intact. Human face appearance/reported flicker remain accepted; do not reopen without regression evidence. Chat stays excluded.

## Exact next step — MVP-02a, not authentication implementation

On the next authorized continuation, settle the **minimal name/PIN identity/security choices** proposed in [guest access](docs/guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented): normalization/uniqueness/32-character length semantics, PIN policy/KDF, legacy valid-cookie binding, login token/simultaneous-browser policy, expired/revoked identity treatment, bounded durable throttling and public name projection/migration. Approval of the order did **not** approve those specific proposals. Keep registration/login simple; no account-management expansion. Preserve stable session/seat/owner identity; never adopt/merge seats by name.

Then follow approved MVP-02b/c authentication+names, MVP-03a/b penalty-only60-second rule+centered overlay, MVP-04 stable public-card placement and MVP-05 natural wood, each separately verified/reviewed/published. The penalty duration is still hard-coded10000ms in event application: prove/approve backward-compatible historical replay before changing it; all-answer completion already exists. No unrelated timer/mechanic changes.

Required human room/penalty/interaction/wood/coherence acceptance and fresh applicable R4/R7 gates remain; no automatic Stage12/deployment. Stage11a/revision1.4 result changes, physical-device/private-LAN HTTPS, expanded certification and nonessential polish/optimization remain deferred. Existing wood proof/back replacement are not automatically accepted or authorized.

## Environment and safety

Node26.13.1/npm12.2.2. Confirmed isolated disposable PostgreSQL18 `penky-shell-test`, loopback127.0.0.1:55434, DB `penky_shell_test`; all mutating runners were serial. Final explicit stop succeeded: **exited(0)**. Anonymous volume retention means stop does not erase test data. Reconfirm [disposal safety](docs/postgres.md) before another DB runner. Development stays loopback-only.
