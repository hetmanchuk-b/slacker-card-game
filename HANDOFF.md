# Penky — fresh-session handoff

## Objective and current boundary

Finish the existing playable, coherent online multiplayer MVP one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05), [D014](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [completion gates](docs/stages/completion-gates.md).

**Latest human review rejects shell acceptance** and requires MVP-01–MVP-05. This continuation is **inspection/documentation/planning only**: present the revised order before implementation. No runtime/client/schema/dependency changes or new implementation/test passes are claimed. Baseline was clean `55edf0c`, equal to `origin/main`; latest implemented increment remains `e6e0fcf`. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Required remaining order

1. **MVP-01:** automatic authoritative match entry for all connected participants after host start; manual resync recovery-only. Next dependency-ready behavior increment once implementation is authorized.
2. **MVP-02a:** approve minimal identity/security choices in [guest access](docs/guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented). Name/PIN deferral is explicitly superseded, but proposed normalization/uniqueness/PIN/token/migration/throttling policies are not yet approved.
3. **MVP-02b/c:** durable secure name/PIN authentication preserving stable identity/seat/owner, then simple auth UI and public table seat names (maximum32 characters). No email/OAuth/recovery/profile/avatar/social/external auth.
4. **MVP-03a/b:** authoritative penalty-only60-second decision window with existing immediate all-answer completion, then prominent centered offender seat/name/reason/Reject/instructions/countdown overlay with usable donor hand. Keep validation/privacy/reservations/remainders/disconnect/recovery. Do not change unrelated timers/mechanics.
5. **MVP-04:** presentation-only stable subtle public-card offsets/rotations and modest size increase, zone/order/motion/input preserved; no gameplay randomness/replay changes.
6. **MVP-05:** natural warm honey-oak grain/tone/rim/depth/light/contact-shadow refinement using existing references/seams, no scene redesign. Existing wood proof is not automatically accepted; retain applicable source/license/integration gates. No face/back replacement.
7. **R4/R7:** fresh applicable repository/browser/real-DB gates, independent review/fixes and human running-game penalty/room/interaction/wood/coherence acceptance. Only then separately authorized Stage12 secure deployment and real manual multiplayer/release acceptance.

Execute one bounded increment and stop after verification/review/publication. The roadmap contains each increment's acceptance/gates; do not start all automatically. Stage11a/revision1.4 result changes, physical-device/private-LAN HTTPS, expanded certification and nonessential polish/optimization remain deferred. Chat stays excluded. Accepted face appearance/reported flicker must not be reopened without regression evidence.

## Inspected seams and implementation risks

- **Start:** `src/server/transport.ts` resync attaches a pre-match lobby peer but returns before registering its game subscription when no game is assigned. `src/client/game-connection.ts` reconnects/resyncs on its own successful start acknowledgment only. Existing `GameHost.subscribeCommittedCapture` can register a lobby observer without a current game; inspect/use that existing seam with server authorization, ordered delivery/resource fences and state-only authority rather than polling or treating notifications as assignments.
- **Identity:** `PostgresGuestAccess` / `migrations/003_guest_access.sql` retain stable identity and membership separately from one stored bearer-token hash per identity. A PIN must use a salted slow password KDF, not the bearer token's SHA-256. Proposed credential binding reuses stable identity; login token rotation/simultaneous browsers and expired/revoked/legacy identity treatment require explicit decisions. Do not silently overwrite/merge identities or infer a seat from a name. Public name projection/storage contracts must be approved and tested.
- **Penalty:** `src/game/penalties.ts` already emits completion after every eligible response; timer duration is hard-coded as10000ms during event application. A constant-only change can reinterpret old event replay. Prove backward-compatible replay/recovery and approve necessary event/version/persistence evolution **before** affected implementation; do not rewrite old history or reset active remainders. New approved rules target60seconds; code still10seconds at this checkpoint.
- **Presentation:** `src/client/table-scene.ts` has procedural wood, existing lit materials/rim/lip and public pile placement shared through `tableCard`; faces are currently rendered with zero rotation. Reuse those seams and existing `TableMotion`; no new coordinator/renderer/camera design. Load applicable UI/Three.js skills when implementing, not a speculative rendering audit now.

## Retained verification and limits

[Penalty evidence](docs/evidence/stage-11-shell-wip/penalty-hand/README.md) owns prior TDD, review corrections and six captures: broad101/102 browser pass, focused22/22 then final10/10; **no clean final102-case gate**. Previous repository check passed579 Node tests/9 DB skips and both builds; bundle-size warning remains. Review fixed narrow private-peek overlap, contrast and recipient/responded wording; follow-ups found no remaining issues within that scope. Human review now requests the centered redesign, not deletion of safeguards.

Reuse unchanged [Chat](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md), [faces](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md), [committed-table](docs/evidence/stage-11-shell-wip/committed-table/README.md), [room-shell](docs/evidence/stage-11-shell-wip/room-shell/README.md) and [R2](docs/evidence/stage-11-shell-wip/r2-acceptance.md) evidence with every failed/partial-run, real-versus-fixture and emulation qualification intact. No broad bootstrap/full-match/successor/standalone DB gate was newly executed by this planning pass. Stage11 is not complete.

## Planning-checkpoint verification and review

`git diff --check` passed. Local Markdown checks passed for182 link paths across the9 changed documents and25 heading/explicit-ID links in added lines; these are local checks, not external URL validation. Focused independent read-only review found no issues: all five findings, increment order, identity approval boundary, replay compatibility and preserved evidence qualifications are covered. Reviewer ran no tests/DB/browser checks. No application tests/builds/browser/DB runners were needed or run for this documentation-only checkpoint. Present the order and obtain implementation authorization; identity policy choices remain a separate gate.

## Environment and safety

Previously recorded Node26.13.1/npm12.2.2; known disposable PostgreSQL18 `penky-shell-test`, loopback127.0.0.1:55434, DB `penky_shell_test`. Last explicit stop was Exited(0), not rechecked in this planning pass. Inherited anonymous volume/tmpfs means stopping does not prove erasure. Reconfirm [disposal safety](docs/postgres.md) before any DB runner; serial mutating runners only. Development stays loopback-only.
