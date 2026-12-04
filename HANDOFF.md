# Penky — fresh-session handoff

## Objective and boundary

Stage11 remains active; MVP-02c is accepted within its bounded scope, not whole-shell acceptance. The latest user continuation authorized the next dependency-ready increment. Its **MVP-03a compatibility prerequisite is assessed; implementation is blocked by required approval of event/history evolution**, not by the former general execution pause. Do not change the timer constant, start MVP-03b or advance stages while this decision is pending.

Start with the [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [concise Stage11 requirements](docs/stages/stage-11.md), [shared gates](docs/stages/completion-gates.md) and [compatibility assessment](docs/evidence/stage-11-shell-wip/penalty-timer-compatibility/README.md). The assessment owns findings, the proposed decision and future verification, not an approved implementation contract.

## Current checkpoint

At task start, `main` matched `origin/main` at `e2675be` with a clean working tree. No unrelated `.pi/` work was present or touched. This checkpoint changes documentation only; no application, gameplay, SQL, stored data or runtime timer was changed.

MVP-01 automatic entry and MVP-02 stable name/PIN identity remain implemented. Corrected MVP-02c authentication/presentation at `613a474` was explicitly accepted; [human-correction evidence](docs/evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns launcher flows, screenshots, review and failed-run qualifications. Existing name/PIN policy, cookie proof, explicit membership restore/consent/start, stable seat/owner/retry/reconnect and cross-tab privacy remain authoritative. Face appearance/reported flicker acceptance remains bounded; wood/coherence/whole-shell acceptance is open.

MVP-06 central visual final-card reveal is planned as a separate presentation increment before final Stage11 acceptance; reuse assets/scene/animation and preserve accessible text, D002 and authoritative lifetime. It is not permission to skip the ordered dependencies.

## Verified findings and checks

`penalty-started` stores no duration; `applyPenaltyEvent` creates10000ms timers during both live application and replay. Full replay and materialized snapshot recovery must agree, so a constant-only60000ms change would reinterpret historical events and could reject historical expiries.

Recommended pending decision: explicitly record60000ms for new penalty starts, keep missing-duration legacy events at10000ms, and evolve the history-archive version with backward-compatible readers and fail-closed older-binary behavior. Existing active/suspended penalties retain their original window/remainder; no stored-history rewrite or global timer refactor. Details/acceptance obligations are in the assessment.

Fresh unchanged-code baseline: **39/39** focused penalty/archive/runtime/rollback Node tests passed, no skips. Documentation links/diff checks passed; independent read-only review found no issues and ran no tests. No new60-second behavior is implemented or verified. Full repository/browser/real PostgreSQL/transport gates were not rerun for this assessment. Earlier MVP-02c gates remain historical:95/95 browser,121/121 real transport and repository587 passes/18 DB skips/builds; retain their evidence qualifications, not fresh acceptance claims.

## Exact next step

Request approval of the bounded event/history compatibility extension. After explicit approval, implement MVP-03a test-first and run its required engine/replay/recovery/real-DB/transport/browser gates plus independent implementation review. If further format/architecture evolution is necessary, stop for approval again.

Remaining order:03a timer →03b centered penalty responses →04 public-card placement/readability →05 wood →06 final-card reveal →R4/R7 current-tree/human acceptance. Stage11a/revision1.4 results, Chat restoration/account recovery, physical-device/private-LAN HTTPS and expanded certification remain deferred/excluded. Stage12 does not start automatically.

No DB/container/browser environment was started or revalidated. Reconfirm [disposable DB safety](docs/postgres.md) before future mutating runners; serialize workloads.
