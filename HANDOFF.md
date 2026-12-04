# Penky — fresh-session handoff

## Objective and boundary

**MVP-03b visual/usability human acceptance is approved at `3b0db58`. MVP-04 is authorized next; stop before MVP-05.** The49/50 broad browser gate is not passed. The eight-seat claim disconnect remains a **potential MVP blocker requiring targeted investigation before final R4/R7 acceptance**. Do not reopen accepted penalties without regression evidence or begin broad transport redesign.

[Roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments) owns order/status; [Stage11](docs/stages/stage-11.md) requirements; [shared gates](docs/stages/completion-gates.md) acceptance; [03b evidence/captures](docs/evidence/stage-11-shell-wip/penalty-centered/README.md) failed runs, screenshots, review and real-versus-wire-fixture boundaries.

## Current implementation

Task started on clean `main` at `b916694`, matching upstream. No unrelated `.pi/` work was touched. Only `PenaltyView.tsx`, `GameConnectionView.tsx`, `style.css`, affected browser tests and documentation changed; no rules/server/protocol/persistence/timer/asset/dependency changes.

The nonblocking notification is centered in the free tabletop area: authorized public offender seat/name/reason, full-name wrapping, one countdown, undesirable-card instructions and eligible **Reject** using the existing null-card refusal. Recipient/responded feedback remains own-only. No modal/focus trap/automatic focus move or new command path.

Hand input remains exposed. Primary content precedes the same feedback/peek lifecycle; normal-height scroll retains a visible response row. Heights≤500px use a horizontally centered scroll strip below the hand; compact padding/nonsticky responses preserve focused controls. Native Procedures retains card selection/**Refuse contribution**. D002 clearing/no replay, busy/pause/expiry/reset fences, reservations and atomic all-answer completion remain unchanged.

MVP-03a still uses60000ms penalties and sole archive v2; v1 development matches remain intentionally unsupported. Any old match/lobby-data reset requires separate approval. No existing accounts/databases/data were reset/deleted. Accepted MVP-02c authentication and face/flicker remain bounded, not whole-shell acceptance.

## Verification and open qualification

- Final `npm run check`:589 Node passes/18 explicit DB skips, format/lint/types and both builds passed. Existing>500KB bundle warning remains.
- All9 penalty browser cases passed after fixes and again within the final broad run:2/4/8/full/literal names, eligible refusal/privacy, native fallback, restrictions/pause/reset/expiry, keyboard/narrow touch, peek dismissal, short-height focus and real UI-dealt HTTPS/PostgreSQL completion. TDD/visual checks fixed short-strip clipping and default720px action visibility; details/failures belong to the evidence report.
- **Final broad browser gate49/50, not clean.** The previously recorded eight-seat queued-claim case lost its baseline during FIFO-ballot checks. First broad49/50 plus focused1/1 does not erase recurrence on the final tree. No production cause or universal fix is claimed. Keep this open for current-tree/R4/R7 reconciliation; do not weaken limits/assertions or repeat bare runs instead of evidence-based diagnosis.
- Independent read-only review and changed-area follow-up found no issues; reviewers ran no tests. Documentation link/diff checks passed. No standalone PostgreSQL/transport-only suite was repeated for client-only03b; real HTTPS/PostgreSQL browser flows are distinct from Node DB skips. The subsequent user approval accepts MVP-03b visual/usability only, not the49/50 gate or Stage11.

## Environment and next step

Fresh disposable PostgreSQL18 `penky-mvp03b-test` / `penky_mvp03b_test`, loopback55436, was SQL-identity confirmed before tests. It is stopped (`Exited(0)`), anonymous volume retained. Existing storage/accounts were untouched by this task; no task app/browser-test/DB writer remains. Reconfirm [DB safety](docs/postgres.md) before mutating runners; serialize workloads.

Do not repeat penalty implementation/review absent regression evidence; its human visual/usability acceptance is recorded. Preserve the potential claim blocker for bounded pre-R4/R7 investigation, not broad redesign or bare successful repeats. Current next implementation: **MVP-04 public-card placement/readability**, authorized by the latest ordered continuation; stop after that increment. Then05 wood →06 central final-card reveal →R4/R7. No automatic Stage11a/revision1.4, release, Chat restoration, account recovery, physical-device/LAN or expanded certification work.
