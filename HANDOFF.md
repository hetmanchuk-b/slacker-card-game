# Penky — fresh-session handoff

## Objective and approval boundary

Maintain the accepted **MVP-02c** checkpoint while awaiting further authorization. Stage11 remains active, but the user's latest execution boundary is **“do not continue yet.”** The latest request adds MVP-06 final-dealt-card visual reveal to the plan/checklist only; do not interrupt the current increment, implement MVP-03a/MVP-06 or advance another stage.

The user explicitly accepted the corrected authentication flows and visual presentation at implementation **`613a474`**. Acceptance is recorded in **`8b701cb`**, pushed to `origin/main`. Consult the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11 specification](docs/stages/stage-11.md#mvp-02c-human-acceptance-correction), [D014 approvals](docs/open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [completion gates](docs/stages/completion-gates.md). MVP-02 is closed within its bounded technical/human scope; whole-shell/Stage11 acceptance remains separate.

## Git state and preserved work

At this planning update's start, `main` matched `origin/main` at `3883c7f`. No unfinished implementation or uncommitted product changes remained. **`.pi/prompts/usage-limit.md` is staged and additionally modified (`AM`) user work**: preserve both versions, do not include it in task commits or alter `.pi/`, `AGENTS.md` or global configuration. This documentation-only update changes the roadmap, Stage11 specification, completion checklist and this checkpoint; no product implementation changes or new acceptance claims.

## Verified progress

MVP-01 automatic entry and MVP-02 name/PIN identity are implemented within their recorded scopes. Accepted MVP-02c provides dedicated registered-first Sign in/Create account screens, automatic lobby-interface display after cookie proof, registration-only matching PIN confirmation and keyboard-accessible inline eye controls. Any6–12 ASCII-digit PIN, leading zeros, normalized Unicode names, explicit sign-out and the no-forgotten-PIN-recovery notice remain. Membership restore/accept/start stay explicit. Stable identity, seat/owner continuity, internal guest migration, cancellation/retry/cross-tab privacy and reconnect guarantees are preserved; unusable registered credentials never silently create a replacement guest.

The [acceptance/evidence report](docs/evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns actual-launcher registration/login/same-seat restoration evidence, desktop/narrow screenshots, review and failed-run qualifications. Current interfaces belong to [browser access](docs/browser-client.md#named-player-access--mvp-02c), [guest/named access](docs/guest-access.md), [protocol](docs/protocol.md) and [transport](docs/transport.md).

Last implementation gates: **95/95 browser**, **121/121 real HTTPS/PostgreSQL transport**, and **`npm run check`:587 Node passes/18 DB skips**, format/lint/types and both builds passed. DB skips are not DB verification. Independent read-only review found no issues; reviewers ran no checks. No implementation gates were repeated for acceptance/documentation refreshes. MVP-06 is a separate bounded presentation increment because its transient D002 lifetime differs from MVP-04's persistent pile layout; it reuses existing assets/scene/animation, retains accessible text and all lifetime/privacy/rules guarantees. Its planning addition does not lift the pause. Preserve the report's earlier89/95 fixture failures, StrictMode read-count and six-seat HTTP429 pacing corrections, real-versus-wire-fixture boundaries and original registration-investigation qualification. Do not reopen settled investigations without regression evidence.

## Blockers, remaining requirements and exact next step

No unresolved MVP-02c implementation blocker remains. **The operator's pause is the current blocker to execution.** Exact next step: wait for explicit continuation authorization. Only then take the roadmap's MVP-03a prerequisite: inspect historical10-second penalty event/frame compatibility before any60-second timeout change. Obtain approval before necessary event/version/persistence evolution; a constant-only change is unsafe. Do not begin implementation before that gate.

Remaining separate requirements are MVP-03a timer compatibility, MVP-03b centered penalty responses, MVP-04 public-card presentation, MVP-05 wood, MVP-06 final-dealt-card central visual reveal, then R4/R7 current-tree verification and whole-shell human acceptance. Stage11a/release do not start automatically. Account recovery/Chat restoration remain excluded; physical-device/LAN HTTPS and expanded certification remain deferred. Existing>500KB bundle warning is qualified, not optimization authorization.

Last verified environment: Node26.13.1/npm12.2.2; disposable PostgreSQL18.7 `penky-shell-test` / `penky_shell_test`, loopback127.0.0.1:55434. Launcher/browser contexts were closed and container stopped (`Exited(0)`); not rechecked for this documentation task. Anonymous volume retention means stop is not erasure. Reconfirm [DB disposal safety](docs/postgres.md) before future mutating runners and serialize workloads.
